"""
تنظیمات فروشگاه — خواندن/نوشتن از جدول site_settings با پیش‌فرض‌های امن.
"""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings as env
from app.models.site_setting import SiteSetting

API_KEY_MASK = "••••••••"


def normalize_site_url(url: str, *, default_scheme: str = "https") -> str:
    """دامنهٔ خام (dashtestan-store.ir) → https://dashtestan-store.ir"""
    raw = (url or "").strip().rstrip("/")
    if not raw:
        return raw
    if "://" in raw:
        return raw
    if raw.startswith("localhost") or raw.startswith("127.0.0.1"):
        return f"http://{raw}"
    return f"{default_scheme}://{raw.lstrip('/')}"


def default_sms_templates() -> list[dict[str, object]]:
    return [
        {
            "id": "otp_login",
            "label_fa": "کد ورود (OTP)",
            "template_id": 0,
            "enabled": True,
            "parameters": [{"name": "Code", "label_fa": "کد تأیید"}],
        },
        {
            "id": "order_confirmed",
            "label_fa": "تأیید سفارش",
            "template_id": 0,
            "enabled": False,
            "parameters": [
                {"name": "OrderId", "label_fa": "شماره سفارش"},
                {"name": "Amount", "label_fa": "مبلغ (تومان)"},
            ],
        },
        {
            "id": "order_shipped",
            "label_fa": "ارسال سفارش",
            "template_id": 0,
            "enabled": False,
            "parameters": [
                {"name": "OrderId", "label_fa": "شماره سفارش"},
                {"name": "TrackingCode", "label_fa": "کد رهگیری"},
            ],
        },
        {
            "id": "order_delivered",
            "label_fa": "تحویل سفارش",
            "template_id": 0,
            "enabled": False,
            "parameters": [{"name": "OrderId", "label_fa": "شماره سفارش"}],
        },
    ]


def mask_api_key(key: str) -> str:
    return API_KEY_MASK if (key or "").strip() else ""


def default_footer_config() -> dict[str, object]:
    return {
        "columns": [
            {
                "title": "فروشگاه",
                "links": [
                    {"label": "دسته‌بندی‌ها", "href": "/browse"},
                    {"label": "همه محصولات", "href": "/catalog"},
                    {"label": "حساب کاربری", "href": "/account"},
                    {"label": "پیگیری سفارش", "href": "/orders"},
                ],
            },
            {
                "title": "خدمات",
                "links": [
                    {"label": "سفارش عمده و پروژه‌ای", "href": "/business"},
                    {"label": "درباره ما", "href": "/about"},
                    {"label": "تماس", "href": "/contact"},
                    {"label": "قوانین", "href": "/terms"},
                    {"label": "حریم خصوصی", "href": "/privacy"},
                    {"label": "بازگشت کالا", "href": "/returns"},
                ],
            },
        ],
        "show_brand": True,
        "show_contact": True,
        "show_enamad": True,
        "show_social": True,
        "logo_url": "",
        "brand_cta_label": "مشاهده محصولات",
        "brand_cta_href": "/catalog",
        "copyright": "",
        "extra_html": "",
    }


def default_header_config() -> dict[str, object]:
    return {
        "show_search": True,
        "show_category_strip": True,
        "show_theme_toggle": True,
        "show_mega_menu": True,
        "announcement": "",
        "announcement_href": "",
        "logo_url": "",
        "carousel_enabled": False,
        "carousel_placement": "above",
        "carousel_autoplay": True,
        "carousel_interval_ms": 5000,
        "carousel_height": "md",
        "max_nav_links": 5,
    }


DEFAULTS: dict[str, object] = {
    "shop_name": "فروشگاه دشتستان",
    "shop_description": "فروشگاه آنلاین لوازم خانگی، سبک زندگی و وسایل روزمره",
    "default_meta_title": "فروشگاه دشتستان — لوازم خانگی و سبک زندگی",
    "default_meta_description": "خرید آنلاین لوازم خانگی، سبک زندگی و وسایل روزمره با گارانتی اصلی، قیمت رقابتی و ارسال سریع.",
    "site_url": "http://localhost:3000",
    "shipping_flat_toman": 49000,
    "currency_label": "تومان",
    "payment_gateway": "mock",
    "card_transfer_enabled": True,
    "card_number": "6037-9971-1234-5678",
    "card_holder": "فروشگاه دشتستان",
    "card_bank_name": "بانک ملت",
    "card_transfer_instructions": "لطفاً کد رهگیری سفارش را در توضیحات واریز بنویسید.",
    "zarinpal_merchant_id": "",
    "zarinpal_sandbox": True,
    "zarinpal_callback_url": "",
    "google_analytics_id": "",
    "contact_phone": "021-91001234",
    "contact_email": "support@dashtestan-store.ir",
    "contact_whatsapp": "",
    "contact_telegram": "",
    "contact_instagram": "",
    "contact_address": "تهران",
    "contact_hours": "شنبه تا پنج‌شنبه · ۱۰ تا ۱۸",
    "legal_company_name": "",
    "national_id": "",
    "enamad_html": "",
    "return_days": 7,
    "creator_commission_percent": 15,
    # sms.ir — https://sms.ir/
    "sms_enabled": False,
    "sms_ir_api_key": "",
    "sms_ir_api_base": "https://api.sms.ir",
    "sms_ir_line_number": "",
    "dev_otp_code": "123456",
    "sms_templates": default_sms_templates(),
    # AvalAI — https://docs.avalai.ir/fa/
    "avalai_enabled": False,
    "avalai_api_key": "",
    "avalai_username": "",
    "avalai_password": "",
    "avalai_image_model": "gemini-2.5-flash-image",
    "avalai_require_login": True,
    "avalai_max_per_user_hour": 3,
    "avalai_max_per_user_day": 8,
    "avalai_max_global_day": 50,
    "avalai_max_per_ip_hour": 5,
    "avalai_cooldown_seconds": 45,
    "avalai_system_prompt_suffix": (
        "خروجی باید یک تصویر محصول لوازم خانگی با کیفیت بالا باشد.\n"
        "پس‌زمینه: سفید یا خاکستری روشن یکدست.\n"
        "محصول در مرکز با نورپردازی حرفه‌ای — بدون متن اضافی یا واترمارک."
    ),
    "footer_config": default_footer_config(),
    "header_config": default_header_config(),
}


def get_setting(db: Session, key: str, default: object | None = None) -> object:
    row = db.get(SiteSetting, key)
    if row is None:
        return DEFAULTS.get(key, default)
    return row.value


def get_all_settings(db: Session) -> dict[str, object]:
    rows = db.scalars(select(SiteSetting)).all()
    merged = dict(DEFAULTS)
    for r in rows:
        merged[r.key] = r.value
    if not merged.get("zarinpal_merchant_id") and env.zarinpal_merchant_id:
        merged["zarinpal_merchant_id"] = env.zarinpal_merchant_id
    if merged.get("payment_gateway") == "mock" and env.payment_gateway:
        merged["payment_gateway"] = env.payment_gateway
    if not merged.get("sms_ir_api_key") and env.sms_ir_api_key:
        merged["sms_ir_api_key"] = env.sms_ir_api_key
    if env.sms_ir_api_key and not merged.get("sms_enabled"):
        merged["sms_enabled"] = True
    if not merged.get("dev_otp_code") and env.dev_otp_code:
        merged["dev_otp_code"] = env.dev_otp_code
    if merged.get("sms_ir_api_base") in ("https://api.sms.ir/v1", "https://api.sms.ir/v1/"):
        merged["sms_ir_api_base"] = "https://api.sms.ir"
    return merged


def get_admin_settings(db: Session) -> dict[str, object]:
    merged = get_all_settings(db)
    raw_key = str(merged.get("sms_ir_api_key") or "").strip()
    merged["sms_ir_api_key_set"] = bool(raw_key)
    merged["sms_ir_api_key"] = mask_api_key(raw_key)
    avalai_key = str(merged.get("avalai_api_key") or "").strip()
    merged["avalai_api_key_set"] = bool(avalai_key)
    merged["avalai_api_key"] = mask_api_key(avalai_key)
    avalai_password = str(merged.get("avalai_password") or "").strip()
    merged["avalai_password_set"] = bool(avalai_password)
    merged["avalai_password"] = mask_api_key(avalai_password)
    if not isinstance(merged.get("footer_config"), dict):
        merged["footer_config"] = default_footer_config()
    if not isinstance(merged.get("header_config"), dict):
        merged["header_config"] = default_header_config()
    return merged


def shop_settings_raw_key(db: Session) -> str:
    row = db.get(SiteSetting, "sms_ir_api_key")
    if row is not None and str(row.value or "").strip():
        return str(row.value)
    return str(env.sms_ir_api_key or "")


def avalai_raw_key(db: Session) -> str:
    row = db.get(SiteSetting, "avalai_api_key")
    if row is not None and str(row.value or "").strip():
        return str(row.value)
    return ""


def set_setting(db: Session, key: str, value: object) -> None:
    row = db.get(SiteSetting, key)
    if row is None:
        db.add(SiteSetting(key=key, value=value))
    else:
        row.value = value
    db.commit()


def set_settings(db: Session, data: dict[str, object]) -> dict[str, object]:
    for key, value in data.items():
        if key not in DEFAULTS:
            continue
        if key in ("sms_ir_api_key", "avalai_api_key", "avalai_password"):
            raw = str(value or "").strip()
            if raw in ("__CLEAR__", "CLEAR"):
                value = ""
            elif not raw or raw == API_KEY_MASK:
                continue
        if key == "site_url" and value:
            value = normalize_site_url(str(value))
        row = db.get(SiteSetting, key)
        if row is None:
            db.add(SiteSetting(key=key, value=value))
        else:
            row.value = value
    db.commit()
    return get_all_settings(db)


def shipping_flat_toman(db: Session) -> int:
    v = get_setting(db, "shipping_flat_toman", DEFAULTS["shipping_flat_toman"])
    return int(v)


def public_shop_settings(db: Session) -> dict:
    all_s = get_all_settings(db)
    footer = all_s.get("footer_config")
    header = all_s.get("header_config")
    return {
        "shop_name": all_s["shop_name"],
        "shop_description": all_s["shop_description"],
        "default_meta_title": all_s["default_meta_title"],
        "default_meta_description": all_s["default_meta_description"],
        "site_url": normalize_site_url(str(all_s["site_url"])),
        "shipping_flat_toman": all_s["shipping_flat_toman"],
        "currency_label": all_s["currency_label"],
        "payment_gateway": all_s["payment_gateway"],
        "card_transfer_enabled": bool(all_s.get("card_transfer_enabled", True)),
        "card_number": str(all_s.get("card_number") or ""),
        "card_holder": str(all_s.get("card_holder") or ""),
        "card_bank_name": str(all_s.get("card_bank_name") or ""),
        "card_transfer_instructions": str(all_s.get("card_transfer_instructions") or ""),
        "contact_phone": all_s.get("contact_phone", ""),
        "contact_email": all_s.get("contact_email", ""),
        "contact_whatsapp": all_s.get("contact_whatsapp", ""),
        "contact_telegram": all_s.get("contact_telegram", ""),
        "contact_instagram": all_s.get("contact_instagram", ""),
        "contact_address": all_s.get("contact_address", ""),
        "contact_hours": all_s.get("contact_hours", ""),
        "google_analytics_id": all_s.get("google_analytics_id", ""),
        "legal_company_name": str(all_s.get("legal_company_name") or ""),
        "national_id": str(all_s.get("national_id") or ""),
        "enamad_html": str(all_s.get("enamad_html") or ""),
        "return_days": int(all_s.get("return_days") or 7),
        "footer_config": footer if isinstance(footer, dict) else default_footer_config(),
        "header_config": header if isinstance(header, dict) else default_header_config(),
    }
