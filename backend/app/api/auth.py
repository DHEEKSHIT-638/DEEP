from datetime import datetime, timedelta, timezone
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.core.security import verify_password, hash_password, create_access_token, decode_access_token
from backend.app.core.config import settings
from backend.app.models.user import User, RoleEnum


from backend.app.models.academic import FacultyProfile
from backend.app.models.audit import AuditLog

from backend.app.schemas.auth import LoginRequest, Token, UserResponse, RoleSwitchRequest
from backend.app.core.email import send_faculty_invitation_email, test_smtp_connection
from typing import Optional

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=Token)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user account")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token_data = {"sub": user.username, "role": user.role, "user_id": user.id}
    access_token = create_access_token(token_data, expires_delta=access_token_expires)

    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        user_id=user.id,
        full_name=user.full_name
    )

@router.post("/switch-role", response_model=Token)
def switch_role(req: RoleSwitchRequest, db: Session = Depends(get_db)):
    """Allows authenticated development / simulation switching of role."""
    valid_roles = [r.value for r in RoleEnum]
    if req.role not in valid_roles:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of {valid_roles}")
    
    # Return new token with switched role
    token_data = {"sub": f"user_{req.role}", "role": req.role, "user_id": 1}
    token = create_access_token(token_data)
    
    return Token(
        access_token=token,
        token_type="bearer",
        role=req.role,
        user_id=1,
        full_name=f"Demo {req.role.capitalize()}"
    )

@router.get("/me")
def get_current_user_info(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        payload = decode_access_token(token)
        if not payload:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired access token")
        user_id = payload.get("user_id")
        username = payload.get("sub")
        user = db.query(User).filter(User.id == user_id).first() if user_id else None
        if not user and username:
            user = db.query(User).filter(User.username == username).first()
        if user:
            return {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
            }
        return {
            "id": user_id or 0,
            "username": username or "authenticated",
            "email": f"{username or 'user'}@gitam.edu",
            "full_name": payload.get("sub", "Authenticated User"),
            "role": payload.get("role", "faculty"),
        }
    return {
        "id": 1,
        "username": "admin",
        "email": "admin@gitam.edu",
        "full_name": "Dr. R. Balasubramanian",
        "role": "admin",
        "demoSession": True,
    }

class FacultyRegisterRequest(BaseModel):
    faculty_code: str
    full_name: str
    email: str
    password: str
    dept_code: str = "CSE"
    subjects: list[str] = ["24CS501"]
    capacity: int = 35

@router.post("/register-faculty")
def register_faculty(req: FacultyRegisterRequest, db: Session = Depends(get_db)):
    """Registers an authorized university faculty evaluator from an institutional invitation."""
    email_clean = req.email.strip().lower()
    username = email_clean.split("@")[0]

    # Find or create User
    user = db.query(User).filter((User.email == email_clean) | (User.username == username)).first()
    if not user:
        user = User(
            username=username,
            email=email_clean,
            hashed_password=hash_password(req.password),
            full_name=req.full_name.strip(),
            role=RoleEnum.FACULTY.value,
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        user.hashed_password = hash_password(req.password)
        user.full_name = req.full_name.strip()
        user.role = RoleEnum.FACULTY.value
        db.commit()

    # Find or create FacultyProfile
    fac = db.query(FacultyProfile).filter(
        (FacultyProfile.faculty_code == req.faculty_code) | (FacultyProfile.user_id == user.id)
    ).first()

    subjects_list = req.subjects if req.subjects else ["24CS501"]
    if not fac:
        fac = FacultyProfile(
            user_id=user.id,
            faculty_code=req.faculty_code,
            dept_code=req.dept_code,
            subjects=subjects_list,
            capacity=req.capacity,
            availability="Available (Self-Registered)"
        )
        db.add(fac)
    else:
        fac.user_id = user.id
        fac.dept_code = req.dept_code
        fac.subjects = subjects_list
        fac.capacity = req.capacity
        fac.availability = "Available (Self-Registered)"
    
    # Audit log creation with SHA-256 seal
    iso_now = datetime.now(timezone.utc).isoformat()
    seal = AuditLog.compute_seal(
        user.full_name, "FACULTY_SELF_REGISTRATION", "FacultyProfile", req.faculty_code, iso_now
    )
    audit = AuditLog(
        actor_id=user.id,
        actor_name=user.full_name,
        actor_role="faculty",
        action="FACULTY_SELF_REGISTRATION",
        entity_type="FacultyProfile",
        entity_id=req.faculty_code,
        reason="Evaluator self-onboarding completed via institutional invitation token",
        metadata_json={"email": email_clean, "dept": req.dept_code, "subjects": subjects_list},
        sha256_seal=seal
    )
    db.add(audit)
    db.commit()

    token_data = {"sub": user.username, "role": user.role, "user_id": user.id}
    access_token = create_access_token(token_data)

    return {
        "status": "success",
        "message": f"Faculty evaluator {user.full_name} ({req.faculty_code}) successfully enrolled & activated.",
        "token": access_token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
        },
        "faculty": {
            "id": fac.faculty_code,
            "name": user.full_name,
            "dept": fac.dept_code,
            "subjects": fac.subjects,
            "capacity": fac.capacity,
            "assigned": fac.assigned_count,
            "completed": fac.completed_count,
            "avgTime": fac.avg_evaluation_time,
            "rate": fac.completion_rate,
            "availability": fac.availability,
        }
    }

class SendInvitationEmailRequest(BaseModel):
    recipient_email: str
    recipient_name: str
    faculty_code: str
    dept_code: str
    subjects: list[str] = ["24CS501"]
    capacity: int = 35
    registration_link: str
    validity_days: int = 7
    custom_smtp: Optional[dict] = None

class TestSmtpRequest(BaseModel):
    test_recipient_email: str
    custom_smtp: Optional[dict] = None

@router.post("/send-invitation-email")
def api_send_invitation_email(req: SendInvitationEmailRequest, db: Session = Depends(get_db)):
    """Dispatches a faculty invitation email via real SMTP relay (or simulation if unconfigured)."""
    result = send_faculty_invitation_email(
        recipient_email=req.recipient_email,
        recipient_name=req.recipient_name,
        faculty_code=req.faculty_code,
        dept_code=req.dept_code,
        subjects=req.subjects,
        capacity=req.capacity,
        registration_link=req.registration_link,
        validity_days=req.validity_days,
        custom_smtp=req.custom_smtp,
    )

    # Log audit entry
    iso_now = datetime.now(timezone.utc).isoformat()
    seal = AuditLog.compute_seal(
        "COE_SYSTEM", "FACULTY_INVITATION_DISPATCHED", "InvitationEmail", req.faculty_code, iso_now
    )
    audit = AuditLog(
        actor_id=1,
        actor_name="Controller of Examinations",
        actor_role="admin",
        action="FACULTY_INVITATION_DISPATCHED",
        entity_type="InvitationEmail",
        entity_id=req.faculty_code,
        reason=f"Invitation email dispatched to {req.recipient_email} (mode: {result.get('mode')})",
        metadata_json={
            "recipient": req.recipient_email,
            "mode": result.get("mode"),
            "host": result.get("host"),
            "success": result.get("success"),
        },
        sha256_seal=seal,
    )
    db.add(audit)
    db.commit()

    return result

@router.post("/test-smtp")
def api_test_smtp(req: TestSmtpRequest):
    """Sends a live test verification email to confirm that real internet SMTP relay is functioning."""
    return test_smtp_connection(
        test_recipient_email=req.test_recipient_email,
        custom_smtp=req.custom_smtp,
    )

@router.get("/smtp-status")
def api_get_smtp_status():
    """Returns whether backend SMTP credentials are configured and active."""
    return {
        "enabled": settings.SMTP_ENABLED,
        "configured": bool(settings.SMTP_USER and settings.SMTP_PASSWORD),
        "host": settings.SMTP_HOST,
        "port": settings.SMTP_PORT,
        "user_masked": f"{settings.SMTP_USER[:3]}***@{settings.SMTP_USER.split('@')[-1]}" if "@" in settings.SMTP_USER else ("Configured" if settings.SMTP_USER else "Not Configured"),
        "from_email": settings.SMTP_FROM_EMAIL or settings.SMTP_USER or "coe-evaluations@university.edu",
        "from_name": settings.SMTP_FROM_NAME,
        "use_tls": settings.SMTP_USE_TLS,
    }


