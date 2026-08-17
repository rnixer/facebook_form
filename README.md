## Getting Started

```bash
npm run dev
```

# CRM Flow

หน้า `/login-page/page.tsx`

    กด Login
    => /api/auth/login
    => ยิงต่อไป /facebook_form/api/auth/login
    => ถ้าสำเร็จ redirect ไป "/landing"

หน้า `/api/auth/login/route.ts`

    1. รับ username กับ password จากหน้า login
    2. ยิงไป facebook_form: `${AUTH_CENTER_URL}/api/auth/login`
    3. ถ้าถูกต้อง จะ set cookies ฝั่ง frontend app:
       - `crm_user_id`
       - `crm_username`
       - `crm_client_id`
    4. return `{ ok: true }` กลับไปให้หน้า login

หน้า `/landing/page.tsx`

\*\* เป็นตัวกำหนด returnTo และยิงไป CRM หลังบ้าน (`${authCenter}/oauth/crm/authorize/facebook`)

    1. โหลด user ปัจจุบันผ่าน `/api/me`
    2. นำ userId และ clientId จาก cookie ไปใช้ในปุ่ม `connectFacebookPage()`
    3. กด connectFacebookPage() แล้ว redirect browser ไป:

       `${authCenter}/oauth/crm/authorize/facebook`
       + `?client_id=${clientId}`
       + `&user_id=${userId}`
       + `&return_to=/connect-page`

    4. หลัง Facebook OAuth สำเร็จ facebook_form จะ redirect กลับมาที่ `/connect-page?crm_connected=1`

หน้า `/api/me/route.ts`

    Object: อ่านข้อมูล user ปัจจุบันจาก cookie

    1. อ่าน `crm_user_id`, `crm_username`, `crm_client_id`
    2. ถ้ามี `crm_user_id` จะ return user/client กลับไป
    3. ถ้าไม่มี `crm_user_id` จะ return 401 `not logged in`
    
หน้า `/connect-page`

    Object:
    1. โหลดข้อมูล user/client ผ่าน `/api/me`
    2. โหลดรายการ Facebook Pages ของผู้ใช้ผ่าน API `/api/facebook/pages`
    3. ให้ผู้ใช้เลือก page
    4. เมื่อกด Connect จะยิง `POST /api/facebook/connect-page`
    5. ถ้า connect สำเร็จ redirect ไป `/leads`

    หมายเหตุ:
    - หน้า connect ไม่ส่ง `user_id` เองแล้ว
    - route proxy ฝั่ง frontend จะอ่าน `crm_user_id` จาก cookie แล้วส่งต่อ facebook_form


`/api/facebook/pages`

    Object: โหลด Facebook Pages ผ่าน facebook_form

    1. อ่าน `crm_user_id` จาก cookie
    2. ถ้าไม่มี cookie จะ return 401 `not logged in`
    3. ยิงต่อไป facebook_form:

       `${AUTH_CENTER}/api/facebook/pages?user_id=${crm_user_id}`

    4. facebook_form จะใช้ user_id ไปหา Facebook user token แล้วเรียก Meta Graph API `/me/accounts`
    5. response ที่ส่งกลับ frontend คือ list ของ pages

    หมายเหตุ:
    - route นี้ไม่ได้ใช้ Authorization header/JWT แล้ว
    - route นี้ไม่ fetch กลับมาหาตัวเองแล้ว

`/api/facebook/connect-page`

    Object: เมื่อกด connect จะส่งต่อไป facebook_form เพื่อผูก page

    1. รับ body จากหน้า connect:
       - `page_id`
       - `client_id`
    2. อ่าน cookie:
       - `crm_user_id`
       - `crm_client_id`
    3. inject ค่าเพิ่มก่อนส่งต่อ:
       - `user_id` จาก `crm_user_id`
       - `client_id` จาก body หรือ `crm_client_id`
    4. ยิงต่อไป:

       `POST ${AUTH_CENTER}/api/facebook/connect-page`

    5. facebook_form จะ subscribe app กับ page และบันทึกลง `page_connections`

หน้า `/leads`

    Object:
    1. โหลด user/client ผ่าน `/api/me`
    2. โหลด leads ล่าสุดจาก DB:

       `/api/crm/leads/list?take=50&user_id=${userId}&client_id=${clientId}`

    3. แสดง leads จาก facebook_form

    หมายเหตุ:
    - flow หลักตอนนี้ไม่ได้ใช้ access_token/JWT จาก localStorage แล้ว
    - หน้า `/leads` ตอนนี้เน้นอ่าน leads จาก DB
    - ปุ่ม manual sync/pull ยังถูก comment ไว้ในหน้า

`/api/crm/leads/list`

    Object:
    1. อ่าน query `take` และ `client_id` จาก URL
    2. อ่าน `crm_user_id` จาก cookie เป็น source of truth
    3. ถ้าไม่มี `crm_user_id` จะ return 401
    4. สร้าง target ไป facebook_form:

       `${AUTH_CENTER}/api/crm/leads/list`
       + `?take=${take}`
       + `&user_id=${crm_user_id}`
       + `&client_id=${clientId}`

    5. ส่ง response จาก facebook_form กลับ browser

`/api/crm/leads/pull`

    Object: route สำหรับ manual pull leads จาก facebook_form

    1. รับ `user_id`, `client_id`, `limit` จาก query
    2. ส่งต่อไป `${AUTH_CENTER}/api/crm/leads/pull`
    3. route นี้ยังส่ง Authorization header ต่อไปด้วย แต่ไม่ได้เป็น flow หลักของหน้า `/leads` ตอนนี้

`/api/auth/logout`

    Object: logout ฝั่ง frontend

    1. ปัจจุบันล้าง cookie `crm_user_id`
    2. ถ้าต้องการ logout ให้สมบูรณ์ ควรล้าง `crm_username` และ `crm_client_id` เพิ่มด้วย

--------------------- ของระบบเก่า ---------------------

# Login Facebook Flow

ส่วนนี้เป็น legacy OAuth SSO flow ยังมีไฟล์อยู่ใน repo แต่ไม่ใช่ flow หลักของ CRM connect-page ตอนนี้

หน้า `/auth/callback/page.tsx`

    Object: หน้ารับ redirect จาก OAuth SSO เดิม

    1. อ่าน query จาก URL ได้ `code`, `state`
    2. decode state ด้วย `JSON.parse(atob(state))`
    3. fetch `/api/auth/redeem` เพื่อแลก token
    4. เก็บ `access_token` และ `user` ลง localStorage
    5. redirect ไป `returnTo`

`/api/auth/redeem`

    Object: เติม client_secret, redirect_uri แล้ว fetch ไป `/oauth/token` ของ facebook_form

    หมายเหตุ:
    - route นี้เป็นของ legacy OAuth SSO
    - CRM flow ปัจจุบันใช้ cookie `crm_user_id` เป็นหลัก ไม่ได้ใช้ localStorage JWT
