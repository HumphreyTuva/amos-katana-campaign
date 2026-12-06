import base64, re, requests
from datetime import datetime
from django.conf import settings as S

def _base(): return "https://sandbox.safaricom.co.ke" if S.MPESA_ENV == "sandbox" else "https://api.safaricom.co.ke"

def normalize_phone(p):
    p = re.sub(r"\D", "", p)
    if p.startswith("0"): p = "254" + p[1:]
    if p.startswith("7") or p.startswith("1"): p = "254" + p
    if not re.fullmatch(r"254[17]\d{8}", p): raise ValueError("Enter a valid Safaricom number")
    return p

def _token():
    r = requests.get(_base() + "/oauth/v1/generate?grant_type=client_credentials", auth=(S.MPESA_KEY, S.MPESA_SECRET), timeout=15)
    r.raise_for_status(); return r.json()["access_token"]

def stk_push(phone, amount, ref):
    ts = datetime.now().strftime("%Y%m%d%H%M%S")
    pwd = base64.b64encode(f"{S.MPESA_SHORTCODE}{S.MPESA_PASSKEY}{ts}".encode()).decode()
    body = {"BusinessShortCode": S.MPESA_SHORTCODE, "Password": pwd, "Timestamp": ts,
            "TransactionType": "CustomerPayBillOnline", "Amount": amount, "PartyA": phone,
            "PartyB": S.MPESA_SHORTCODE, "PhoneNumber": phone,
            "CallBackURL": f"{S.MPESA_CALLBACK_BASE}/api/mpesa/callback/{S.MPESA_CALLBACK_TOKEN}/",
            "AccountReference": ref, "TransactionDesc": "Campaign contribution"}
    r = requests.post(_base() + "/mpesa/stkpush/v1/processrequest", json=body,
                      headers={"Authorization": f"Bearer {_token()}"}, timeout=20)
    r.raise_for_status(); return r.json()
