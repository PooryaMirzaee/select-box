"""کتابخانهٔ تصاویر مشترک — آپلود، فهرست، ویرایش alt، حذف."""

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.deps_auth import require_admin
from app.db.session import get_db
from app.models.media_asset import MediaAsset
from app.schemas.media_library import MediaAssetAltIn, MediaAssetOut
from app.services.storage import delete_upload, public_url, resolve_local_path
from app.services.upload_security import sanitize_filename, secure_image_upload

router = APIRouter(
    prefix="/admin/media",
    tags=["admin-media"],
    dependencies=[Depends(require_admin)],
)


def _to_out(row: MediaAsset) -> MediaAssetOut:
    return MediaAssetOut(
        id=row.id,
        storage_key=row.storage_key,
        filename=row.filename,
        mime_type=row.mime_type,
        alt_text=row.alt_text,
        byte_size=row.byte_size,
        url=public_url(row.storage_key),
        created_at=row.created_at if hasattr(row, "created_at") else None,
    )


@router.get("", response_model=list[MediaAssetOut])
def list_media(
    q: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=60, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    stmt = select(MediaAsset).order_by(MediaAsset.id.desc())
    term = (q or "").strip()
    if term:
        like = f"%{term}%"
        stmt = stmt.where(
            or_(
                MediaAsset.filename.ilike(like),
                MediaAsset.alt_text.ilike(like),
            )
        )
    rows = db.scalars(stmt.offset(offset).limit(limit)).all()
    return [_to_out(row) for row in rows]


@router.post("", response_model=MediaAssetOut)
async def upload_media(
    file: UploadFile = File(...),
    alt_text: str = Form(""),
    db: Session = Depends(get_db),
):
    original = sanitize_filename(file.filename or "image")
    key, mime = await secure_image_upload(
        file,
        "media/library",
        max_bytes=10 * 1024 * 1024,
    )
    byte_size: int | None = None
    path = resolve_local_path(key)
    if path is not None:
        try:
            byte_size = path.stat().st_size
        except OSError:
            byte_size = None

    row = MediaAsset(
        storage_key=key,
        filename=original,
        mime_type=mime,
        alt_text=alt_text.strip() or None,
        byte_size=byte_size,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _to_out(row)


@router.patch("/{asset_id}", response_model=MediaAssetOut)
def update_media(asset_id: int, body: MediaAssetAltIn, db: Session = Depends(get_db)):
    row = db.get(MediaAsset, asset_id)
    if not row:
        raise HTTPException(status_code=404, detail="تصویر یافت نشد")
    row.alt_text = (body.alt_text or "").strip() or None
    db.commit()
    db.refresh(row)
    return _to_out(row)


@router.delete("/{asset_id}")
def delete_media(asset_id: int, db: Session = Depends(get_db)):
    row = db.get(MediaAsset, asset_id)
    if not row:
        raise HTTPException(status_code=404, detail="تصویر یافت نشد")
    delete_upload(row.storage_key)
    db.delete(row)
    db.commit()
    return {"ok": True}
