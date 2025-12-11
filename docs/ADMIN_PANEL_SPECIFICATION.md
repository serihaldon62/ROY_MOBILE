# QuickStore.AI Admin Panel - Feature Specification

## Overview
The Admin Panel is the central hub for store owners to manage their entire e-commerce operations. It provides comprehensive tools for inventory, orders, payments, delivery, customers, and branding.

---

## 1. Dashboard Overview

### 1.1 Key Metrics Cards
| Metric | Description | Update Frequency |
|--------|-------------|------------------|
| Total Revenue | Sum of all completed orders | Real-time |
| Orders Today | Number of orders placed today | Real-time |
| Pending Orders | Orders awaiting processing | Real-time |
| Low Stock Items | Products below threshold | Real-time |
| Active Customers | Customers with orders in 30 days | Daily |

### 1.2 Quick Actions
- Add New Product
- Process Next Order
- View Recent Orders
- WhatsApp Commands Guide

### 1.3 Analytics Charts
- Revenue trend (7/30/90 days)
- Orders by status breakdown
- Top selling products
- Customer acquisition trend

---

## 2. Inventory Management

### 2.1 Product List View
**UI Components:**
- DataTable with sorting, filtering, pagination
- Search bar (name, SKU, category)
- Bulk actions toolbar
- Filter sidebar (category, status, stock level)

**Columns:**
| Column | Type | Sortable | Filterable |
|--------|------|----------|------------|
| Image | Thumbnail | No | No |
| Name | Text | Yes | Yes |
| SKU | Text | Yes | Yes |
| Category | Badge | Yes | Yes |
| Price | Currency | Yes | Yes |
| Compare Price | Currency | Yes | No |
| Stock | Number + Badge | Yes | Yes |
| Status | Toggle | No | Yes |
| Actions | Buttons | No | No |

**Bulk Actions:**
- Update stock quantities
- Change category
- Set active/inactive
- Delete products
- Export to CSV

### 2.2 Product Detail/Edit Page
**Sections:**
1. **Basic Info**
   - Name (required)
   - Description (rich text editor)
   - SKU (auto-generated or manual)
   
2. **Pricing**
   - Price (required)
   - Compare at price (strikethrough)
   - Tax settings (GST/HSN)
   
3. **Media**
   - Hero image (drag & drop)
   - Gallery images (up to 10)
   - Image reordering
   
4. **Inventory**
   - Track inventory toggle
   - Stock quantity
   - Low stock threshold
   - Allow backorders toggle
   
5. **Organization**
   - Category (dropdown + create new)
   - Tags (multi-select)
   - Visibility settings

### 2.3 Stock Alerts
- Configurable low stock threshold per product
- Email notifications when stock falls below threshold
- Dashboard widget showing low/out of stock items
- Bulk stock update modal

---

## 3. Order Lifecycle Management

### 3.1 Order Status Flow
```
┌──────────┐    ┌────────────┐    ┌────────┐    ┌─────────┐    ┌───────────┐
│ Pending  │ -> │ Processing │ -> │ Packed │ -> │ Shipped │ -> │ Delivered │
└──────────┘    └────────────┘    └────────┘    └─────────┘    └───────────┘
      │                                               │
      └──────────────> ┌───────────┐ <───────────────┘
                       │ Cancelled │
                       └───────────┘
```

### 3.2 Orders List View
**Filters:**
- Date range picker
- Order status (multi-select)
- Payment status (pending, paid, refunded)
- Delivery partner
- Customer search

**Quick Actions per Order:**
- View details (slide-over panel)
- Update status (dropdown)
- Print invoice
- Send tracking update
- Contact customer (WhatsApp/Email)

### 3.3 Order Detail View
**Sections:**
1. **Header**
   - Order ID + Status badge
   - Created date/time
   - Action buttons (Print, Email, Update Status)

2. **Customer Info Card**
   - Name, Email, Phone
   - Link to customer profile
   - Order history count

3. **Items Table**
   - Product image, name, variant
   - Quantity, unit price, total
   - Subtotal, taxes, shipping, discount, total

4. **Shipping Info**
   - Delivery address
   - Delivery partner
   - Tracking number (editable)
   - Estimated delivery date
   - Delivery notes

5. **Payment Info**
   - Payment method
   - Payment status
   - Transaction ID
   - Refund button (if applicable)

6. **Timeline/Activity Log**
   - Order placed
   - Payment received
   - Status changes
   - Tracking updates
   - Customer communications

### 3.4 Order Actions
| Action | Trigger | Effect |
|--------|---------|--------|
| Confirm | Pending → Processing | Sends confirmation email |
| Pack | Processing → Packed | Updates inventory |
| Ship | Packed → Shipped | Triggers tracking email |
| Deliver | Shipped → Delivered | Completes order |
| Cancel | Any → Cancelled | Restores inventory, triggers refund |

---

## 4. Payments Dashboard

### 4.1 Overview Cards
- Total Revenue (selected period)
- Pending Payments
- Refunds Processed
- Average Order Value

### 4.2 Transaction List
**Columns:**
- Date/Time
- Order ID (linked)
- Customer
- Amount
- Payment Method
- Status (Paid/Pending/Refunded)
- Actions

### 4.3 Payment Methods Config
**Supported Methods:**
1. **Stripe**
   - Connect/Disconnect button
   - Test mode toggle
   - Webhook status indicator
   
2. **Cash on Delivery**
   - Enable/Disable toggle
   - Extra COD charges setting
   - COD availability by zone

3. **Bank Transfer** (future)
   - Bank details form
   - Instructions template

### 4.4 Payouts (Stripe)
- Payout schedule display
- Manual payout request
- Payout history

---

## 5. Delivery Tracking

### 5.1 Delivery Partners Management
**Add Partner Form:**
- Partner name
- API integration type (manual/API)
- API credentials (if applicable)
- Default for new orders toggle

**Supported Integrations:**
- Manual (tracking URL template)
- Shiprocket
- Delhivery
- Blue Dart
- India Post

### 5.2 Delivery Zones
**Zone Configuration:**
- Zone name
- Pincode ranges (multi-input)
- Delivery fee
- Minimum order for free delivery
- Estimated delivery days
- Active/Inactive toggle

### 5.3 Shipment Tracking View
**Columns:**
- Order ID
- Customer
- Delivery Partner
- Tracking Number
- Status
- Shipped Date
- Expected Delivery
- Actions

**Status Badges:**
- Awaiting Pickup
- In Transit
- Out for Delivery
- Delivered
- Failed Delivery
- Returned

### 5.4 Tracking Update Flow
1. Manual entry or API sync
2. Customer notification (email + WhatsApp)
3. Timeline update in order detail

---

## 6. Customer Management

### 6.1 Customer List
**Columns:**
- Name
- Email
- Phone
- Total Orders
- Total Spent
- Last Order Date
- Tags
- Actions

**Filters:**
- Search (name, email, phone)
- Order count range
- Spend amount range
- Tags
- Last active period

### 6.2 Customer Profile
**Sections:**
1. **Header**
   - Name, avatar (initials)
   - Contact info
   - Quick actions (Email, WhatsApp)

2. **Statistics**
   - Total orders
   - Total spent
   - Average order value
   - Member since

3. **Order History**
   - Full order list with status
   - Quick view modal

4. **Addresses**
   - Saved addresses list
   - Default shipping/billing markers

5. **Notes & Tags**
   - Internal notes (admin only)
   - Customer tags for segmentation

### 6.3 Customer Actions
- Export customer list (CSV)
- Bulk tag assignment
- Send promotional email (future)

---

## 7. Branding Editor

### 7.1 Store Identity
**Fields:**
- Store name
- Tagline/Slogan
- Logo upload (with preview)
- Favicon upload

### 7.2 Color Theme
**Primary Palette:**
- Primary color picker
- Secondary color picker
- Accent color picker
- Background color

**Preview Panel:**
- Live preview of color changes
- Light/Dark mode toggle

### 7.3 Typography (Future)
- Heading font family
- Body font family
- Font size scale

### 7.4 Store Information
- Business address
- Contact email
- Contact phone
- Social media links
- Business hours

### 7.5 Legal Pages
- Privacy Policy editor
- Terms of Service editor
- Return Policy editor
- Shipping Policy editor

---

## 8. Invoice & GST Settings

### 8.1 Invoice Configuration
**Settings:**
- Auto-generate invoices toggle
- Invoice number prefix
- Starting invoice number
- Invoice footer text
- Include business logo toggle

**Invoice Template Preview**
- Sample invoice with current settings
- Download sample PDF

### 8.2 GST Settings
**Fields:**
- GST registered toggle
- GSTIN number (validated)
- Business legal name
- State code
- Enable HSN codes toggle
- Default tax rate

### 8.3 Tax Rules (Future)
- Tax by category
- Tax exemptions
- Interstate vs Intrastate

---

## 9. Settings

### 9.1 Account Settings
- Profile information
- Change password
- Email preferences

### 9.2 Store Settings
- Store URL/Slug
- Store status (Published/Unpublished)
- Maintenance mode

### 9.3 Integrations
**Current:**
- Stripe connection
- WhatsApp Business API
- Resend Email API

**Future:**
- Google Analytics
- Facebook Pixel
- Shiprocket

### 9.4 Notifications
- Order notifications (Email/WhatsApp)
- Low stock alerts
- Daily summary emails

---

## 10. WhatsApp Bot Commands Reference

### Customer Commands
| Command | Description |
|---------|-------------|
| `/products` | Browse product catalog |
| `/orders` | View order history |
| `/track <order_id>` | Track specific order |
| `/help` | List available commands |

### Admin Commands
| Command | Description |
|---------|-------------|
| `/inventory` | View low stock items |
| `/stats` | Daily sales summary |
| `/orders pending` | List pending orders |

---

## Navigation Structure

```
📊 Dashboard
├── Overview
├── Analytics
└── Quick Actions

📦 Products
├── All Products
├── Add Product
├── Categories
└── Inventory Alerts

🛒 Orders
├── All Orders
├── Pending
├── Processing
├── Shipped
└── Completed

💳 Payments
├── Transactions
├── Payment Methods
└── Payouts

🚚 Delivery
├── Shipments
├── Delivery Zones
└── Partners

👥 Customers
├── All Customers
├── Segments
└── Export

🎨 Branding
├── Store Identity
├── Colors & Theme
└── Legal Pages

⚙️ Settings
├── Account
├── Store Settings
├── Integrations
├── Invoicing
└── GST Settings
```

---

## UI Components Library

### Shared Components
- `DataTable` - Sortable, filterable table with pagination
- `StatusBadge` - Colored status indicators
- `MetricCard` - Dashboard stat cards
- `SlideOverPanel` - Side panel for details
- `ConfirmDialog` - Action confirmation modals
- `ImageUploader` - Drag & drop image upload
- `RichTextEditor` - WYSIWYG content editor
- `DateRangePicker` - Date range selection
- `ColorPicker` - Theme color selection
- `SearchInput` - Global search with suggestions

---

## API Endpoints Required

### Products
- `GET /products` - List with filters
- `POST /products` - Create product
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `POST /products/bulk` - Bulk operations

### Orders
- `GET /orders` - List with filters
- `GET /orders/:id` - Order details
- `PUT /orders/:id/status` - Update status
- `POST /orders/:id/invoice` - Generate invoice

### Customers
- `GET /customers` - List customers
- `GET /customers/:id` - Customer profile
- `PUT /customers/:id` - Update customer

### Delivery
- `GET /delivery-zones` - List zones
- `POST /delivery-zones` - Create zone
- `PUT /shipments/:id/tracking` - Update tracking

### Settings
- `GET /settings` - Get all settings
- `PUT /settings` - Update settings
- `POST /settings/branding/logo` - Upload logo

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Dec 2024 | Initial specification |
