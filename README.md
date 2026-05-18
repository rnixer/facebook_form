## Getting Started

```bash
npm run dev

# Login Facebook Flow

หน้า /login-page-fb/pages.tsx

    กด Login with facebook => ไปหลังบ้าน => /auth/callback/page.tsx

หน้า /auth/callback/page.tsx

    อ่าน params => เอา code ไปแลก token (fetch เอา)
    => redirect ไปตาม returnTo

    OBJECT: หน้าหลักสำหรับ redirect จากหลังบ้าน

    1.  อ่่าน queey จาก url ได้ code , state
    2.  decode state: ด้วย const parsed = JSON.parse(atob(state));
        JSON.parse(_) แปลง string JSON → กลับเป็น object
        atob() ถอด Base64 → กลับเป็น string JSON
    3.  fetch("/api/auth/redeem", { method:"POST", body: { code,        client_id: clientId } })
        ได้ access_token + user เก็บลง localStorage
    4.  redirect ไป returnTo (อยู่ใน state) router.replace(returnTo)

    ** สาระวันนี้ ถ้าจะทำจาก Object =>  Base64
       ทำโดย  const state = btoa(JSON.stringify(statePayload)); กลับกันจากข้อ 3 ข้างบนอานะ

 /api/auth/redeem

    ODBECT : เติม client_secret,redirect_uri และ fetch ไป /auth-center/oauth/token หลังบ้านเพื่อแลก token

    client_secret,redirect_uri ถูกเก็บไว้ใน .env หน้าบ้านโดย client_secret ต้องเลือกโดยหาจาก clientId


# CRM Flow

หน้า /login-page/pages.tsx

    กด Login => /banner/api/auth/login/route.ts => /auth-center/api/auth/login/route.ts => "/landing/page.tsx"

หน้า /api/auth/login/route.ts

    1.รับ username กับ password ยิงไป /auth-center/api/auth/login/route.ts
    2.ถ้าถูก set cookies ชื่อ "crm_user_id", "crm_username" และ crm_client_id
     หลังจากนั้น return res { ok: true } ที่ set cookie ที่ว่ามาไว้แล้ว

หน้า /landing/page.tsx

    1.นำ userId ที่ได้ไปใช้ในปุ่ม connectFacebookPage()
    กด connectFacebookPage() => /api/me/route.ts => get username ,clientId และ userId จาก cookie
    2. นำ cookie ที่ได้มาดึง userId เพื่อส่งไปหลังบ้าน => /oauth/crm/authorize/facebook และ redirect ไป "/connect-page"

หน้า /connect-page

    Object :
    1. โหลดรายการ Facebook Pages ของผู้ใช้ (ผ่าน API /api/facebook/pages) แล้วให้ผู้ใช้เลือก
    2.เมื่อเข้าหน้า connect useEffect ทำงาน ยิงไป "/banner/api/facebook/pages" แล้วยิงต่อไปหลังบ้าน /auth-center/api/facebook/pages


/api/facebook/pages

    Object : โหลดครั้งแรก GET รับ req มาดึง header authorization แล้วเอาไปยิง ${AUTH_CENTER}/api/facebook/pages ได้ข้อมูล user ต่างๆ และได้ชื่อ pages ที่ user มีด้วย


/api/facebook/connect-page

    Object : เมื่อกด connect POST ยิงไป `${AUTH_CENTER}/api/facebook/connect-page` เผื่อผูกเพจ


หน้า /leads

    Object
    1.โหลด leads ล่าสุดจาก DB มาแสดง (/api/crm/leads/list?take=50) ใช้ access_token (JWT ของระบบ) จาก localStorage เพื่อยืนยันตัวตนกับ backend

/api/crm/lead/list

    Object:
    1.อ่าน query take จาก URL ของ browser เช่น take=50
    2.ดึง Authorization header ที่ browser ส่งมา (JWT)
    3.สร้าง target เป็น URL ของ auth-center:
    4.fetch ไป auth-center พร้อมส่ง authorization เดิมไปด้วย
    5.เอา response (status + body + content-type) ส่งกลับให้ browser


```
