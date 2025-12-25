Below is a **simple, necessary-only backend documentation** for **Campus FixIt**, focused strictly on what is required to build and consume the backend.

---

# 📘 Campus FixIt – Backend API Documentation

## 🔧 Tech Stack (Assumed)

* **Backend**: Node.js + Express
* **Database**: PostgreSQL
* **Auth**: JWT (JSON Web Token)
* **Image Upload**: Multipart form-data (stored locally or cloud)

---

## 👤 User Roles

| Role    | Description                     |
| ------- | ------------------------------- |
| student | Can create and track own issues |
| admin   | Can view and manage all issues  |

---

## 🔐 Authentication

### JWT Rules

* JWT sent in `Authorization` header

```
Authorization: Bearer <token>
```

* Token payload contains:

```json
{
  "userId": "uuid",
  "role": "student | admin"
}
```

---

## 🗄 Database Schema (Necessary Only)

### users

```sql
id UUID PRIMARY KEY
name TEXT
email TEXT UNIQUE
password_hash TEXT
role TEXT CHECK (role IN ('student','admin'))
created_at TIMESTAMP
```

### issues

```sql
id UUID PRIMARY KEY
title TEXT
description TEXT
category TEXT
status TEXT
priority TEXT
image_url TEXT
remarks TEXT
user_id UUID REFERENCES users(id)
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

## 📌 Enums

### Issue Status

* `OPEN`
* `IN_PROGRESS`
* `RESOLVED`

### Category

* `ELECTRICAL`
* `WATER`
* `INTERNET`
* `INFRASTRUCTURE`

### Priority (Optional)

* `LOW`
* `MEDIUM`
* `HIGH`

---

## 🔑 Auth APIs

### 1️⃣ Register User

**POST** `/auth/register`

**Request**

```json
{
  "name": "Ayush",
  "email": "ayush@email.com",
  "password": "password123"
}
```

**Response**

```json
{
  "message": "User registered successfully"
}
```

---

### 2️⃣ Login

**POST** `/auth/login`

**Request**

```json
{
  "email": "ayush@email.com",
  "password": "password123"
}
```

**Response**

```json
{
  "token": "jwt_token_here"
}
```

---

## 📝 Issue APIs (Student)

### 3️⃣ Create Issue

**POST** `/issues`

**Headers**

```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request**

```
title: "Water leakage"
description: "Leak near hostel block A"
category: "WATER"
priority: "MEDIUM"
image: file(optional)
```

**Response**

```json
{
  "id": "issue_uuid",
  "status": "OPEN"
}
```

---

### 4️⃣ Get My Issues

**GET** `/issues/my`

**Query Params (optional)**

```
status=OPEN
category=WATER
```

**Response**

```json
[
  {
    "id": "uuid",
    "title": "Water leakage",
    "status": "IN_PROGRESS",
    "category": "WATER",
    "created_at": "timestamp"
  }
]
```

---

## 🛠 Admin APIs

### 5️⃣ Get All Issues

**GET** `/admin/issues`

**Headers**

```
Authorization: Bearer <admin_token>
```

**Response**

```json
[
  {
    "id": "uuid",
    "title": "Internet down",
    "status": "OPEN",
    "user_id": "student_uuid"
  }
]
```

---

### 6️⃣ Update Issue Status

**PATCH** `/admin/issues/:id`

**Request**

```json
{
  "status": "IN_PROGRESS",
  "remarks": "Technician assigned"
}
```

**Response**

```json
{
  "message": "Issue updated successfully"
}
```

---

## 🛡 Authorization Middleware

### Rules

* `student` → only access own issues
* `admin` → access all issues
* Block unauthorized access with `403`

---

## 📤 Image Upload (Necessary)

* Accept only:

  * `jpg`, `png`, `jpeg`
* Max size: `5MB`
* Store image URL in `issues.image_url`

---

## ❌ Error Response Format (Common)

```json
{
  "error": "Unauthorized"
}
```

---