import os, re, ipaddress
from urllib.parse import urlparse
import httpx
from dotenv import load_dotenv

load_dotenv()

SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy"}
SUSPICIOUS_TERMS = {"login", "verify", "update", "secure", "account", "password",
                    "wallet", "claim", "urgent", "bank", "confirm"}
URGENCY_TERMS = {"urgent", "immediately", "suspended", "blocked", "expire", "verify now",
                 "act now", "within 24 hours", "final warning"}
CREDENTIAL_TERMS = {"password", "one-time password", "otp", "passcode", "login details",
                    "credit card", "bank details", "pin"}

def risk_level(score):
    if score >= 85: return "Critical"
    if score >= 65: return "High"
    if score >= 35: return "Medium"
    return "Low"

async def improve_explanation(subject, base_explanation, recommendations):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        return base_explanation
    model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
    prompt = (
        "You are a cautious cybersecurity education assistant. Explain the supplied "
        "heuristic findings in plain language in at most 90 words. Do not claim certainty. "
        "Do not tell the user to open or execute anything. Findings: "
        f"{base_explanation}. Recommendations: {'; '.join(recommendations)}"
    )
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}",
                json={"contents": [{"parts": [{"text": prompt}]}]}
            )
            response.raise_for_status()
            data = response.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            return text[:1200] if text else base_explanation
    except Exception:
        return base_explanation

def build_result(score, findings, recommendations, subject):
    score = max(0, min(100, int(score)))
    level = risk_level(score)
    if level in ("Critical", "High"):
        verdict = "Potential threat detected"
    elif level == "Medium":
        verdict = "Needs caution and verification"
    else:
        verdict = "No strong warning signs found"
    explanation = " ".join(findings) if findings else (
        "The submitted information did not trigger the prototype's configured warning rules. "
        "This does not guarantee that it is safe."
    )
    return {
        "risk_score": score, "risk_level": level, "verdict": verdict,
        "findings": findings, "explanation": explanation,
        "recommendations": recommendations, "subject": subject
    }

async def analyze_url(raw_url):
    value = raw_url.strip()
    candidate = value if "://" in value else "https://" + value
    parsed = urlparse(candidate)
    host = (parsed.hostname or "").lower()
    score, findings, actions = 5, [], []
    if not host:
        score += 45
        findings.append("The address could not be parsed as a normal website URL.")
        actions.append("Do not open the link until its source and address are verified.")
    else:
        if parsed.scheme != "https":
            score += 15
            findings.append("The URL does not use HTTPS encryption.")
            actions.append("Prefer the organisation's official HTTPS website.")
        try:
            ipaddress.ip_address(host)
            score += 25
            findings.append("The URL uses a raw IP address instead of a familiar domain name.")
            actions.append("Verify the destination independently before visiting.")
        except ValueError:
            pass
        if host in SHORTENERS:
            score += 20
            findings.append("The link uses a URL-shortening service, which hides the final destination.")
            actions.append("Use a trusted link-expansion or security service before opening it.")
        if host.startswith("xn--") or ".xn--" in host:
            score += 20
            findings.append("The domain contains punycode, which can sometimes disguise look-alike characters.")
            actions.append("Check the spelling of the domain carefully.")
        if len(value) > 100:
            score += 10
            findings.append("The URL is unusually long.")
        if value.count("@") > 0:
            score += 20
            findings.append("The URL contains an @ symbol, which can be used to confuse readers about the destination.")
        matches = sorted(t for t in SUSPICIOUS_TERMS if t in value.lower())
        if matches:
            score += min(25, 5 * len(matches))
            findings.append("The URL contains attention-grabbing terms: " + ", ".join(matches) + ".")
            actions.append("Avoid entering passwords, OTPs, or payment details through this link.")
    if not actions:
        actions = ["Check the domain against the organisation's official website.",
                   "Do not enter sensitive information unless you have independently verified the site."]
    result = build_result(score, findings, actions, value)
    result["explanation"] = await improve_explanation(value, result["explanation"], actions)
    return result

async def analyze_email(subject, sender, body):
    content = (subject + " " + sender + " " + body).lower()
    score, findings, actions = 5, [], []
    urgency = sorted(t for t in URGENCY_TERMS if t in content)
    creds = sorted(t for t in CREDENTIAL_TERMS if t in content)
    urls = re.findall(r"https?://[^\s<>()]+", body, flags=re.I)
    if urgency:
        score += min(30, 10 * len(urgency))
        findings.append("The message uses urgency or pressure language: " + ", ".join(urgency) + ".")
        actions.append("Pause and verify the request using a separate, official contact channel.")
    if creds:
        score += min(35, 12 * len(creds))
        findings.append("The message refers to sensitive credentials or financial information: " + ", ".join(creds) + ".")
        actions.append("Never share passwords, PINs, or OTPs in response to an email.")
    if urls:
        score += min(25, 10 * len(urls))
        findings.append(f"The email contains {len(urls)} web link(s); their destinations should be checked separately.")
        actions.append("Do not click unexpected links; navigate to the official site yourself.")
    if sender and ("gmail.com" in sender.lower() or "outlook.com" in sender.lower()) and any(x in content for x in ["bank", "payment", "account suspended"]):
        score += 15
        findings.append("A general email provider appears alongside a message claiming to represent a financial service.")
    if not findings:
        findings.append("No configured phishing indicators were found in the submitted text.")
    actions.append("If you are unsure, contact the sender through a known, trusted channel.")
    result = build_result(score, findings, actions, subject or "Email content")
    result["explanation"] = await improve_explanation(subject, result["explanation"], actions)
    return result

async def analyze_login(data):
    score, findings, actions = 0, [], []
    if data.location.lower() != data.known_location.lower():
        score += 30
        findings.append(f"The login location ({data.location}) differs from the usual location ({data.known_location}).")
        actions.append("Confirm whether you recognise this sign-in location.")
    if data.device.lower() != data.known_device.lower():
        score += 25
        findings.append("The device differs from the device recorded as usual.")
        actions.append("Review active sessions and sign out of devices you do not recognise.")
    if data.failed_attempts >= 5:
        score += 30
        findings.append(f"There were {data.failed_attempts} failed sign-in attempts.")
        actions.append("Change the password if you suspect exposure and enable multi-factor authentication.")
    elif data.failed_attempts >= 3:
        score += 15
        findings.append(f"There were {data.failed_attempts} failed sign-in attempts.")
    if data.impossible_travel:
        score += 40
        findings.append("The sample event is flagged as an impossible-travel pattern.")
        actions.append("Verify the sign-in immediately and revoke unfamiliar sessions if necessary.")
    if not findings:
        findings.append("No configured unusual-login indicators were found in this sample.")
    if not actions:
        actions.append("Continue monitoring account activity and keep multi-factor authentication enabled.")
    result = build_result(score, findings, actions, f"{data.location} · {data.device}")
    result["explanation"] = await improve_explanation("Login activity", result["explanation"], actions)
    return result
