from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class MarkEntrySchema(BaseModel):
    value: Optional[float] = None
    notAnswered: bool = False
    flag: Optional[str] = "Answered"
    comment: Optional[str] = ""
    pageLink: Optional[int] = 1

class AutosaveRequest(BaseModel):
    evaluationId: int
    marks: Dict[str, MarkEntrySchema]
    annotations: List[Dict[str, Any]] = []
    activeTimeSec: int = 0

class EvaluationSubmitRequest(BaseModel):
    evaluationId: int
    scriptId: Optional[str] = None
    maxScore: Optional[float] = None
    marks: Dict[str, MarkEntrySchema]
    annotations: List[Dict[str, Any]] = []
    activeTimeSec: int
    allVisitedAcknowledged: bool = True

class GovernanceActionRequest(BaseModel):
    reason: str
    acknowledged: bool = True
    entityId: Optional[str] = None
    coSignerId: Optional[str] = None
    totpCode: Optional[str] = None
