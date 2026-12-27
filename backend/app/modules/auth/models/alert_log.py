import enum
import uuid
from typing import TYPE_CHECKING

from app.infrastructure.database import Base
from sqlalchemy import Boolean, ForeignKey, Text, Uuid
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship


class AlertTriggerType(str, enum.Enum):
    PRICE_DROP = "price_drop"
    BACK_IN_STOCK = "back_in_stock"


if TYPE_CHECKING:
    from .tracked_item import TrackedItem
    from .user import User


class AlertLog(Base):
    __tablename__ = "alert_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    item_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("tracked_items.id", ondelete="CASCADE"), index=True
    )

    message: Mapped[str] = mapped_column(Text)
    trigger_type: Mapped[AlertTriggerType] = mapped_column(
        SAEnum(
            AlertTriggerType,
            name="alert_trigger_type_enum",
            values_callable=lambda obj: [e.value for e in obj],
        )
    )
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, index=True)

    user: Mapped["User"] = relationship(back_populates="alert_logs")
    item: Mapped["TrackedItem"] = relationship(back_populates="alert_logs")
