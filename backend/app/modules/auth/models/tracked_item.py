import datetime
import enum
import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from app.infrastructure.database import Base
from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
    Uuid,
)
from sqlalchemy import (
    Enum as SAEnum,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship


class ItemStatus(str, enum.Enum):
    ACTIVE = "active"
    SYNCING = "syncing"
    ERROR = "error"


if TYPE_CHECKING:
    from .alert_log import AlertLog
    from .price_history import PriceHistory
    from .user import User


class TrackedItem(Base):
    __tablename__ = "tracked_items"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )

    url: Mapped[str] = mapped_column(Text)
    title: Mapped[str] = mapped_column(String(512))
    domain: Mapped[str] = mapped_column(String(255), index=True)
    collection_name: Mapped[str | None] = mapped_column(
        String(100), nullable=True, index=True
    )
    css_selector: Mapped[str | None] = mapped_column(Text, nullable=True)
    current_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    target_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(10), default="RUB")

    in_stock: Mapped[bool] = mapped_column(Boolean, default=True)
    notify_on_stock: Mapped[bool] = mapped_column(Boolean, default=False)

    status: Mapped[ItemStatus] = mapped_column(
        SAEnum(
            ItemStatus,
            name="item_status_enum",
            values_callable=lambda obj: [e.value for e in obj],
        ),
        default=ItemStatus.SYNCING,
        index=True,
    )
    last_checked_at: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True, index=True
    )

    user: Mapped["User"] = relationship(back_populates="tracked_items")
    price_history: Mapped[list["PriceHistory"]] = relationship(
        back_populates="item", cascade="all, delete-orphan"
    )
    alert_logs: Mapped[list["AlertLog"]] = relationship(
        back_populates="item", cascade="all, delete-orphan"
    )
