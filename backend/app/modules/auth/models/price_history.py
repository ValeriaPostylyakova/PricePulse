import datetime
import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from app.infrastructure.database import Base
from sqlalchemy import BigInteger, Boolean, DateTime, ForeignKey, Index, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

if TYPE_CHECKING:
    from .tracked_item import TrackedItem


class PriceHistory(Base):
    __tablename__ = "price_history"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    item_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("tracked_items.id", ondelete="CASCADE")
    )
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    in_stock: Mapped[bool] = mapped_column(Boolean, default=True)
    recorded_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    item: Mapped["TrackedItem"] = relationship(back_populates="price_history")

    __table_args__ = (
        Index("ix_price_history_item_recorded", "item_id", "recorded_at"),
    )
