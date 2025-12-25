## 1️⃣ Campus FixIt – Campus Issue Reporting App

### 📌 Problem Statement

Colleges face daily maintenance issues, but there is no structured way to report, track, and resolve them.

Build a **Campus Issue Reporting System** where students can raise issues and admins can manage and resolve them.

---

### 🎯 Functional Requirements

#### Student (Mobile App)

* User registration & login
* Create an issue with:

  * Title
  * Description
  * Category (Electrical, Water, Internet, Infrastructure)
  * Optional photo
* View all issues raised by them
* Track issue status:

  * Open
  * In Progress
  * Resolved
* Filter issues by category and status

#### Admin (Backend-driven)

* View all reported issues
* Update issue status
* Add remarks
* Mark issue as resolved

---

### 🗄 Backend Requirements

* User & Admin roles
* CRUD APIs for issues
* Image upload handling
* Authorization middleware

---

### 🚀 Bonus (Optional)

* Email / push notification on status change
* Issue priority levels
