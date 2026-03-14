# 🧪 Lab Asset Manager - User Guide

Welcome to the **Lab Asset Manager**! This is a simple, secure, and modern system designed to help colleges or laboratories keep track of their equipment, consumables, and issues. 

Whether you are tracking expensive oscilloscopes or packs of resistors, this system ensures nothing gets lost and everything is accounted for.

---

## 🎯 What does this system do?

The system has four main jobs:

1. **Keep an Inventory**: It holds a complete list of all the items you have in the lab (chemicals, electronics, mechanical tools, etc.), and how many of them are currently available.
2. **Add New Stock**: When you buy new items, you can record who you bought them from, how many you bought, and even save a picture of the bill.
3. **Track Items Given to Students/Staff**: When someone needs an item, you completely track who took it, what they took, and whether it needs to be returned or if it's consumable (like a battery or chemical) that won't come back.
4. **Analytics & Reports**: It automatically shows you charts and graphs of what items are used the most, sends alerts when you are running low on stock, and lets you download excel-friendly reports.

---

## 👥 Who can use this system? (Roles & Access)

Not everyone should be allowed to do everything. This system uses **Roles** to restrict access:

* **Main Administrator (Full Access)**: This is the boss. They can see everything, do everything, and are the *only* ones who can add or remove other administrators.
* **Inventory Manager**: They can view the dashboard and manage the items in the inventory (add new items, edit names, delete mistakes).
* **Stock Entry**: They can view the dashboard and record new incoming stock/purchases. They *cannot* issue items to students or edit the master inventory list.
* **Issue Manager**: They sit at the front desk. They can issue items to students/staff and accept returns, but cannot add new stock.
* **View Only**: Perfect for higher-up management or auditors. They can log in and see the dashboard and analytics, but cannot change *any* data.

> **Note on Security:** For extra safety, the system requires a fresh login in every new browser tab. You can't leave a tab open accidentally for someone else to use!

---

## 🔄 How the Workflow Works

Here is a simple example of how the system handles the day-to-day operations:

### 1. Adding an Item to the System
Let's say you buy Arduino Boards for the first time.
* You go to **Inventory** and click **"Add Item"**. You call it "Arduino Uno", put it in the "Electronics" category, and say you want to be warned if the stock drops below 5. 

### 2. Receiving a Shipment
A shipment of 20 Arduinos arrives.
* You go to **Enter Stock**. You select "Arduino Uno", type in `20`, add the supplier's name, and click save. 
* *Result:* The system now shows you have 20 Arduinos in stock.

### 3. Issuing the Item to a Student
A student named John (ID: 12345) asks to borrow an Arduino for a project.
* You go to **Issue / Return**. You select the "Arduino Uno", enter John's details, select **"Returnable"** (because he must bring it back), and issue it.
* *Result:* The stock automatically drops to 19.

### 4. Returning the Item
John finishes his project and brings the Arduino back.
* You go to **Issue / Return**. Under the "Pending Returns" list, you see John's name. You click **"Mark as Returned"**.
* *Result:* The stock automatically goes back up to 20!

*(If John had taken a "Non-Returnable" item, like a piece of wire, the stock would just drop permanently without expecting a return.)*

---

## 📊 The Dashboard

When you log in, the first thing you see is the **Dashboard**. This is your control center. It tells you immediately:

* **Are any items running low?** (If stock drops below the threshold you set, it flashes yellow here).
* **Who owes you items?** (A quick list of students who haven't returned their gear).
* **Recent Activity**: A history log showing exactly *who* (which admin) issued *what* item to *which* student, and on what date.

## 📈 Analytics & Reports

If you need to show reports to the Head of Department, just go to the **Analytics** page.
* You can see beautiful charts showing which items are the most popular.
* You can see if Students, Faculty, or Lab Assistants borrow the most items.
* You can click **"Export CSV"** to download the entire history of transactions into an Excel file.

---

## 🛡️ Admin Approval Workflow

If someone who is *not* the Main Admin tries to add a new employee to the system or delete one, they can't do it directly. Instead, their action is sent as an **Approval Request**.

The Main Admin will see a notification bell on their Admins page. They can review the request and click **Approve** or **Reject**. This keeps the system completely secure from rogue employees.

---

*Thank you for using the Lab Asset Manager. Your inventory is finally under control!*
