```sql
create table tbl_org (
  id            bigint unsigned primary key auto_increment,
  name          varchar(200) not null,
  timezone      varchar(64) not null default 'UTC',
  created_at_utc datetime not null default current_timestamp,
  updated_at_utc datetime not null default current_timestamp on update current_timestamp
) engine=innodb;

create table tbl_user (
  id            bigint unsigned primary key auto_increment,
  org_id        bigint unsigned not null,
  email         varchar(255) not null,
  name          varchar(200) not null,
  is_active     boolean not null default true,
  created_at_utc datetime not null default current_timestamp,
  updated_at_utc datetime not null default current_timestamp on update current_timestamp,
  unique key uk_user_email (org_id, email),
  constraint fk_user_org foreign key (org_id) references tbl_org(id),
  index idx_user_org_active (org_id, is_active)
) engine=innodb;

create table tbl_practitioner (
  id            bigint unsigned primary key auto_increment,
  user_id       bigint unsigned not null,
  timezone      varchar(64) null,
  created_at_utc datetime not null default current_timestamp,
  updated_at_utc datetime not null default current_timestamp on update current_timestamp,
  unique key uk_practitioner_user (user_id),
  constraint fk_prac_user foreign key (user_id) references tbl_user(id),
  index idx_prac_user (user_id)
) engine=innodb;

create table tbl_org_non_working_day (
  id              bigint unsigned primary key auto_increment,
  org_id          bigint unsigned not null,
  start_date_loc  date not null,
  end_date_loc    date not null,
  name            varchar(200) not null,
  is_recurring    boolean not null default false,
  is_full_day     boolean not null default true,
  start_time_loc  time null,
  end_time_loc    time null,
  created_at_utc  datetime not null default current_timestamp,
  updated_at_utc  datetime not null default current_timestamp on update current_timestamp,
  constraint fk_onwd_org foreign key (org_id) references tbl_org(id),
  index idx_onwd_dates (org_id, start_date_loc, end_date_loc),
  check (end_date_loc >= start_date_loc)
) engine=innodb;

create table tbl_practitioner_non_working_day_override (
  id                      bigint unsigned primary key auto_increment,
  practitioner_id         bigint unsigned not null,
  org_non_working_day_id  bigint unsigned not null,
  start_time_loc          time null,
  end_time_loc            time null,
  override_start_date_loc date null,
  override_end_date_loc   date null,
  note                    varchar(500) null,
  created_at_utc          datetime not null default current_timestamp,
  updated_at_utc          datetime not null default current_timestamp on update current_timestamp,
  unique key uk_prac_nwd_override (practitioner_id, org_non_working_day_id, override_start_date_loc),
  constraint fk_pnwdo_prac foreign key (practitioner_id) references tbl_practitioner(id),
  constraint fk_pnwdo_onwd foreign key (org_non_working_day_id) references tbl_org_non_working_day(id),
  constraint check_override_dates check (override_end_date_loc is null or override_end_date_loc >= override_start_date_loc),
  index idx_pnwdo_practitioner (practitioner_id),
  index idx_pnwdo_dates (practitioner_id, override_start_date_loc, override_end_date_loc)
) engine=innodb;

create table tbl_working_schedule_template (
  id                      bigint unsigned primary key auto_increment,
  practitioner_id         bigint unsigned not null,
  name                    varchar(200) not null,
  effective_from_date_loc date not null,
  effective_to_date_loc   date null,
  slot_duration_minutes   smallint unsigned not null default 30,
  buffer_before_minutes   smallint unsigned not null default 5,
  buffer_after_minutes    smallint unsigned not null default 10,
  is_active               boolean not null default true,
  created_at_utc          datetime not null default current_timestamp,
  updated_at_utc          datetime not null default current_timestamp on update current_timestamp,
  constraint fk_wst_prac foreign key (practitioner_id) references tbl_practitioner(id),
  index idx_wst_prac_dates (practitioner_id, effective_from_date_loc, effective_to_date_loc)
) engine=innodb;

create table tbl_working_schedule_window (
  id              bigint unsigned primary key auto_increment,
  template_id     bigint unsigned not null,
  day_of_week     tinyint unsigned not null check (day_of_week between 0 and 6),
  start_time_loc  time not null,
  end_time_loc    time not null,
  created_at_utc  datetime not null default current_timestamp,
  constraint fk_wsw_template foreign key (template_id) references tbl_working_schedule_template(id) on delete cascade,
  index idx_wsw_template_dow (template_id, day_of_week),
  check (end_time_loc > start_time_loc)
) engine=innodb;

create table tbl_practitioner_availability_override (
  id                  bigint unsigned primary key auto_increment,
  practitioner_id     bigint unsigned not null,
  start_datetime_loc  datetime not null,
  end_datetime_loc    datetime not null,
  is_available        boolean not null,
  reason              varchar(500) null,
  created_at_utc      datetime not null default current_timestamp,
  updated_at_utc      datetime not null default current_timestamp on update current_timestamp,
  constraint fk_pao_prac foreign key (practitioner_id) references tbl_practitioner(id),
  index idx_pao_prac_dates (practitioner_id, start_datetime_loc, end_datetime_loc),
  check (end_datetime_loc >= start_datetime_loc)
) engine=innodb;

create table tbl_slot_generation_batch (
  id                bigint unsigned primary key auto_increment,
  org_id            bigint unsigned not null,
  practitioner_id   bigint unsigned null,
  from_date_loc     date not null,
  to_date_loc       date not null,
  status            enum('pending','running','completed','failed') not null default 'pending',
  slots_generated   int unsigned not null default 0,
  started_at_utc    datetime null,
  completed_at_utc  datetime null,
  error_message     text null,
  created_at_utc    datetime not null default current_timestamp,
  constraint fk_sgb_org foreign key (org_id) references tbl_org(id),
  constraint fk_sgb_prac foreign key (practitioner_id) references tbl_practitioner(id),
  index idx_sgb_status (status, created_at_utc)
) engine=innodb;

create table tbl_slot (
  id                        bigint unsigned primary key auto_increment,
  practitioner_id           bigint unsigned not null,
  slot_generation_batch_id  bigint unsigned null,
  start_at_utc              datetime not null,
  end_at_utc                datetime not null,
  duration_minutes          smallint unsigned not null,
  status                    enum('available','held','booked','cancelled') not null default 'available',
  capacity_total            smallint unsigned not null default 1,
  capacity_held             smallint unsigned not null default 0,
  capacity_booked           smallint unsigned not null default 0,
  created_at_utc            datetime not null default current_timestamp,
  updated_at_utc            datetime not null default current_timestamp on update current_timestamp,
  unique key uk_slot_unique (practitioner_id, start_at_utc),
  constraint fk_slot_prac foreign key (practitioner_id) references tbl_practitioner(id),
  constraint fk_slot_batch foreign key (slot_generation_batch_id) references tbl_slot_generation_batch(id),
  index idx_slot_prac_time (practitioner_id, start_at_utc, status),
  index idx_slot_available (status, start_at_utc),
  check (end_at_utc > start_at_utc),
  check (capacity_held + capacity_booked <= capacity_total)
) engine=innodb;

create table tbl_slot_hold (
  id              bigint unsigned primary key auto_increment,
  slot_id         bigint unsigned not null,
  hold_token      char(36) not null,
  patient_ref     varchar(64) null,
  expires_at_utc  datetime not null,
  created_at_utc  datetime not null default current_timestamp,
  unique key uk_hold_token (hold_token),
  constraint fk_hold_slot foreign key (slot_id) references tbl_slot(id) on delete cascade,
  index idx_hold_slot (slot_id),
  index idx_hold_expiry (expires_at_utc)
) engine=innodb;

create table tbl_appointment (
  id                bigint unsigned primary key auto_increment,
  practitioner_id   bigint unsigned not null,
  slot_id           bigint unsigned not null,
  patient_ref       varchar(64) not null,
  patient_name      varchar(200) not null,
  patient_email     varchar(255) null,
  patient_phone     varchar(32) null,
  start_at_utc      datetime not null,
  end_at_utc        datetime not null,
  status            enum('scheduled','completed','cancelled','no_show') not null default 'scheduled',
  notes             text null,
  scheduled_at_utc  datetime not null default current_timestamp,
  updated_at_utc    datetime not null default current_timestamp on update current_timestamp,
  constraint fk_appt_prac foreign key (practitioner_id) references tbl_practitioner(id),
  constraint fk_appt_slot foreign key (slot_id) references tbl_slot(id),
  index idx_appt_prac_time (practitioner_id, start_at_utc),
  index idx_appt_patient (patient_ref, start_at_utc),
  index idx_appt_status (status)
) engine=innodb;

create table tbl_appointment_event (
  id              bigint unsigned primary key auto_increment,
  appointment_id  bigint unsigned not null,
  event_type      enum('created','rescheduled','cancelled','completed','no_show') not null,
  from_slot_id    bigint unsigned null,
  to_slot_id      bigint unsigned null,
  reason          varchar(500) null,
  created_at_utc  datetime not null default current_timestamp,
  constraint fk_ae_appt foreign key (appointment_id) references tbl_appointment(id),
  index idx_ae_appt_time (appointment_id, created_at_utc)
) engine=innodb;
```



Slot Management System - Schema Documentation
Overview
This is a comprehensive slot management system designed for healthcare providers (practitioners) to manage their availability, generate bookable time slots, and handle patient appointments. The system supports multi-tenant organizations with complex scheduling requirements including holidays, leaves, seasonal schedules, and timezone handling.

Core Entities
tbl_org
Purpose: Multi-tenant organization configuration.
ColumnTypeDescriptionnamevarchar(200)Organization name (e.g., "City Hospital", "Medical Center")timezonevarchar(64)Organization's default timezone (e.g., "America/New_York", "Asia/Kolkata"). Used as fallback when practitioner timezone is not specified.
Key Points:

All local dates/times in the system are interpreted in context of organization or practitioner timezone
Serves as the root entity for multi-tenant data isolation


tbl_user
Purpose: Base user table for all system users.
ColumnTypeDescriptionorg_idbigintOrganization membershipemailvarchar(255)User's email address (unique within organization)namevarchar(200)Full name of the useris_activebooleanWhether the user account is active. Inactive users cannot access the system.
Key Points:

Foundation for identity management
Not all users are practitioners (can be admins, staff, etc.)
One user belongs to one organization

Unique Constraint: (org_id, email) - Same email can exist in different organizations

tbl_practitioner
Purpose: Extension of user for those who provide services and need slot management.
ColumnTypeDescriptionuser_idbigintLink to base user record (1-to-1 relationship)timezonevarchar(64)Practitioner's working timezone. Overrides organization timezone for this practitioner's schedule. Nullable means use org timezone.
Key Points:

Only users who need scheduling become practitioners
All slot management features are tied to practitioners
Timezone is critical: schedules are defined in practitioner's local time, but slots are stored in UTC

Relationship: user (1) ← (1) practitioner

Calendar Management
tbl_org_non_working_day
Purpose: Organization-wide non-working days (holidays, closures, company-wide events).
ColumnTypeSuffixDescriptionorg_idbigint-Which organization this applies tostart_date_locdate_locStart date in organization's local timezoneend_date_locdate_locEnd date in organization's local timezone (inclusive)namevarchar(200)-Holiday name (e.g., "Christmas", "Ramadan", "Year-End Closure")is_recurringboolean-If true, applies every year on the same datesis_full_dayboolean-If true, entire day is non-working. If false, only partial hours (specified by start/end time)start_time_loctime_locFor partial day: start time of non-working period (in org timezone)end_time_loctime_locFor partial day: end time of non-working period (in org timezone)
Examples:
Full-Day Holiday:
sql-- Christmas: Full day off, repeats annually
(org_id=1, start_date_loc='2025-12-25', end_date_loc='2025-12-25', 
 name='Christmas', is_recurring=true, is_full_day=true)
Multi-Day Closure:
sql-- Ramadan: March 1-30, repeats every year
(org_id=1, start_date_loc='2025-03-01', end_date_loc='2025-03-30', 
 name='Ramadan', is_recurring=true, is_full_day=true)
Partial Day:
sql-- Conference: Closed after 2 PM for entire week
(org_id=1, start_date_loc='2025-06-15', end_date_loc='2025-06-19', 
 name='Annual Conference', is_recurring=false, is_full_day=false,
 start_time_loc='14:00', end_time_loc='23:59')
Key Points:

Default behavior: All practitioners are off during these periods
Can be overridden per practitioner using tbl_practitioner_non_working_day_override
Date range support: Single row for multi-day periods (no need for 30 rows for 30-day closure)


tbl_practitioner_non_working_day_override
Purpose: Allows practitioners to work during organization non-working days OR specify custom hours.
ColumnTypeSuffixDescriptionpractitioner_idbigint-Which practitioner this override applies toorg_non_working_day_idbigint-Which org non-working day period is being overriddenstart_time_loctime_locCustom working hours start time (if working partial hours on the holiday)end_time_loctime_locCustom working hours end timeoverride_start_date_locdate_locIf null: override applies to entire date range. If specified: override applies only to this specific date within the range.override_end_date_locdate_locEnd date for multi-day override within the org non-working periodnotevarchar(500)-Reason for override (e.g., "Emergency coverage", "Covering for Dr. Smith")
Logic:

Row exists = Practitioner IS WORKING during that org non-working day
No row = Practitioner follows org policy (not working)

Examples:
Work Entire Holiday Period:
sql-- Dr. Ahmed works all 30 days of Ramadan
(practitioner_id=5, org_non_working_day_id=1, 
 override_start_date_loc=NULL, override_end_date_loc=NULL,
 note='Full availability during Ramadan')
Work Specific Days Within Period:
sql-- Dr. Sarah works only March 15 during Ramadan (March 1-30)
(practitioner_id=8, org_non_working_day_id=1, 
 override_start_date_loc='2025-03-15', override_end_date_loc='2025-03-15',
 note='Emergency coverage')
Work Date Range Within Period:
sql-- Dr. Khan works March 10-20 during Ramadan (March 1-30)
(practitioner_id=12, org_non_working_day_id=1, 
 override_start_date_loc='2025-03-10', override_end_date_loc='2025-03-20',
 note='Mid-month coverage')
Work Partial Hours:
sql-- Dr. Lee works 2-6 PM on Christmas
(practitioner_id=15, org_non_working_day_id=2, 
 start_time_loc='14:00', end_time_loc='18:00',
 override_start_date_loc='2025-12-25', override_end_date_loc='2025-12-25',
 note='Afternoon shift')
Unique Constraint: (practitioner_id, org_non_working_day_id, override_start_date_loc) - Prevents duplicate overrides for same date

Working Schedules
tbl_working_schedule_template
Purpose: Define practitioner's regular working schedule with effective date ranges (supports seasonal schedules).
ColumnTypeSuffixDescriptionpractitioner_idbigint-Which practitioner this schedule belongs tonamevarchar(200)-Schedule name (e.g., "Regular Schedule", "January Only", "Summer Hours")effective_from_date_locdate_locWhen this schedule becomes active (in practitioner's local timezone)effective_to_date_locdate_locWhen this schedule ends (inclusive). NULL means indefinite/ongoing.slot_duration_minutessmallint-Default length of each slot in minutes (e.g., 30 for 30-minute consultations)buffer_before_minutessmallint-Preparation time before each appointment (e.g., 5 min to review patient history)buffer_after_minutessmallint-Documentation time after each appointment (e.g., 10 min for notes)is_activeboolean-Whether this schedule is currently active. Can temporarily disable without deleting.
Examples:
Year-Round Schedule:
sql-- Standard working hours, no end date
(practitioner_id=1, name='Regular Schedule', 
 effective_from_date_loc='2025-01-01', effective_to_date_loc=NULL,
 slot_duration_minutes=30, buffer_before_minutes=5, buffer_after_minutes=10)
Seasonal Schedule:
sql-- Special schedule only for January
(practitioner_id=1, name='January Schedule', 
 effective_from_date_loc='2025-01-01', effective_to_date_loc='2025-01-31',
 slot_duration_minutes=30, buffer_before_minutes=5, buffer_after_minutes=10)
Key Points:

Practitioner can have multiple templates with different date ranges
System picks the active template for any given date during slot generation
Buffers create "busy" time around appointments to prevent back-to-back booking


tbl_working_schedule_window
Purpose: Define actual available time blocks within a schedule template (uses additive model - directly specify when available).
ColumnTypeSuffixDescriptiontemplate_idbigint-Which schedule template this window belongs today_of_weektinyint-Day of week: 0=Sunday, 1=Monday, 2=Tuesday... 6=Saturdaystart_time_loctime_locStart of available window in practitioner's local timezone (e.g., '09:00')end_time_loctime_locEnd of available window in practitioner's local timezone (e.g., '12:00')
Why Direct Windows (Not Base Hours + Breaks)?

Simpler for fragmented schedules (e.g., doctor available 9-12, 2-5, 7-9)
More intuitive: "I'm available these hours" vs "I work 9-9 minus these breaks"
No complex subtraction logic needed during slot generation

Examples:
Full Day with Lunch Break:
sql-- Monday: 9 AM - 12 PM (morning session)
(template_id=1, day_of_week=1, start_time_loc='09:00', end_time_loc='12:00')

-- Monday: 2 PM - 6 PM (afternoon session)
(template_id=1, day_of_week=1, start_time_loc='14:00', end_time_loc='18:00')
Fragmented Schedule:
sql-- Tuesday: Multiple short windows
(template_id=1, day_of_week=2, start_time_loc='09:00', end_time_loc='10:00')
(template_id=1, day_of_week=2, start_time_loc='10:30', end_time_loc='11:30')
(template_id=1, day_of_week=2, start_time_loc='14:00', end_time_loc='16:00')
Evening Clinic:
sql-- Wednesday: Evening hours for working patients
(template_id=1, day_of_week=3, start_time_loc='18:00', end_time_loc='21:00')
Key Points:

Multiple windows per day supported
Each window will be sliced into individual slots during generation
Windows are in practitioner's local time, converted to UTC during slot generation

Cascade Delete: When template is deleted, all windows are automatically deleted

Availability Overrides
tbl_practitioner_availability_override
Purpose: One-off changes to practitioner's regular schedule (leaves, vacations, special availability).
ColumnTypeSuffixDescriptionpractitioner_idbigint-Which practitioner this override applies tostart_datetime_locdatetime_locStart of override period in practitioner's local timezoneend_datetime_locdatetime_locEnd of override period in practitioner's local timezoneis_availableboolean-TRUE = Add availability (special hours), FALSE = Remove availability (leave/vacation)reasonvarchar(500)-Explanation (e.g., "Summer vacation", "Conference attendance", "Special Saturday clinic")
Examples:
Multi-Day Vacation (Unavailable):
sql-- Two-week vacation
(practitioner_id=5, 
 start_datetime_loc='2025-07-01 00:00:00', 
 end_datetime_loc='2025-07-14 23:59:59',
 is_available=false, reason='Summer vacation')
Half-Day Leave (Unavailable):
sql-- Morning appointment, afternoon off
(practitioner_id=5, 
 start_datetime_loc='2025-03-15 00:00:00', 
 end_datetime_loc='2025-03-15 12:00:00',
 is_available=false, reason='Personal appointment')
Special Availability (Available):
sql-- Working Saturday (normally off)
(practitioner_id=5, 
 start_datetime_loc='2025-03-16 09:00:00', 
 end_datetime_loc='2025-03-16 13:00:00',
 is_available=true, reason='Special weekend clinic')
Sick Leave (Unavailable):
sql-- Three days sick
(practitioner_id=5, 
 start_datetime_loc='2025-04-10 00:00:00', 
 end_datetime_loc='2025-04-12 23:59:59',
 is_available=false, reason='Medical leave')
```

**Key Points:**
- Overrides regular schedule windows during slot generation
- Supports both adding and removing availability
- Datetime (not just date) allows precise hour-level control
- This is SEPARATE from org non-working day overrides (those are for working on holidays, these are for personal schedule changes)

---

## Slot Generation

### tbl_slot_generation_batch
**Purpose:** Track slot generation jobs for monitoring, debugging, and idempotency.

| Column | Type | Suffix | Description |
|--------|------|--------|-------------|
| `org_id` | bigint | - | Which organization these slots are for |
| `practitioner_id` | bigint | - | NULL = generate for all practitioners in org, or specific practitioner ID |
| `from_date_loc` | date | `_loc` | Start date for slot generation (in org/practitioner timezone) |
| `to_date_loc` | date | `_loc` | End date for slot generation (in org/practitioner timezone) |
| `status` | enum | - | Job status: 'pending' → 'running' → 'completed' or 'failed' |
| `slots_generated` | int | - | Total number of slots created in this batch |
| `started_at_utc` | datetime | `_utc` | When generation started (UTC) |
| `completed_at_utc` | datetime | `_utc` | When generation finished (UTC) |
| `error_message` | text | - | If failed, contains error details |

**Workflow:**
1. Admin initiates generation: `status='pending'`
2. Background job picks it up: `status='running'`, `started_at_utc=NOW()`
3. Slots are generated and inserted into `tbl_slot`
4. Job completes: `status='completed'`, `completed_at_utc=NOW()`, `slots_generated=500`

**Key Points:**
- Prevents duplicate generation (check if batch already exists for date range)
- Enables monitoring and progress tracking
- Stores reference for all slots generated in this run
- Can regenerate by creating new batch (old slots can be marked cancelled if needed)

---

### tbl_slot
**Purpose:** Individual bookable time slots (pre-generated, stored in UTC).

| Column | Type | Suffix | Description |
|--------|------|--------|-------------|
| `practitioner_id` | bigint | - | Which practitioner this slot belongs to |
| `slot_generation_batch_id` | bigint | - | Link to generation batch for traceability |
| `start_at_utc` | datetime | `_utc` | Slot start time in UTC |
| `end_at_utc` | datetime | `_utc` | Slot end time in UTC |
| `duration_minutes` | smallint | - | Slot length in minutes (denormalized for quick filtering) |
| `status` | enum | - | 'available', 'held', 'booked', 'cancelled' |
| `capacity_total` | smallint | - | How many patients can book this slot (default 1, can be > 1 for group sessions) |
| `capacity_held` | smallint | - | How many are currently on hold (shopping cart, payment processing) |
| `capacity_booked` | smallint | - | How many confirmed bookings |

**Status Flow:**
```
available → held → booked
    ↓         ↓        ↓
cancelled ← cancelled ← cancelled
Capacity Example (Group Session):
sql-- Group therapy: 5 people can book
capacity_total=5, capacity_held=2, capacity_booked=2
-- Status: 'available' (1 spot remaining)
-- Once capacity_held + capacity_booked >= capacity_total → status='booked'
```

**Key Points:**
- **All times in UTC** for consistency across timezones
- Unique constraint `(practitioner_id, start_at_utc)` prevents duplicate slots
- Check constraint enforces `capacity_held + capacity_booked <= capacity_total`
- Slots are immutable once generated; changes handled by cancelling and regenerating

**Unique Constraint:** `(practitioner_id, start_at_utc)` - One slot per practitioner per start time

---

## Booking Flow

### tbl_slot_hold
**Purpose:** Temporary reservations during booking/payment process (prevents double-booking).

| Column | Type | Suffix | Description |
|--------|------|--------|-------------|
| `slot_id` | bigint | - | Which slot is being held |
| `hold_token` | char(36) | - | Unique UUID for this hold (used to confirm/release) |
| `patient_ref` | varchar(64) | - | Reference to patient (from external patient management system) |
| `expires_at_utc` | datetime | `_utc` | When this hold expires (typically 10-15 minutes from creation) |

**Workflow:**
1. Patient selects slot → Create hold with 10-minute expiry
2. Patient completes payment → Convert hold to booking
3. If payment fails/abandoned → Hold expires automatically, slot becomes available again

**Auto-Cleanup:**
- Background job runs every minute to expire old holds
- `UPDATE tbl_slot SET capacity_held = capacity_held - 1 WHERE id IN (SELECT slot_id FROM tbl_slot_hold WHERE expires_at_utc < NOW())`
- `DELETE FROM tbl_slot_hold WHERE expires_at_utc < NOW()`

**Key Points:**
- Prevents race conditions during booking
- Short expiry ensures slots don't stay held indefinitely
- Token-based confirmation ensures security

**Unique Constraint:** `hold_token` is globally unique

**Cascade Delete:** When slot is deleted, holds are automatically deleted

---

### tbl_appointment
**Purpose:** Confirmed patient appointments.

| Column | Type | Suffix | Description |
|--------|------|--------|-------------|
| `practitioner_id` | bigint | - | Which practitioner is providing the service |
| `slot_id` | bigint | - | Which slot was booked |
| `patient_ref` | varchar(64) | - | Reference to patient record (external system) |
| `patient_name` | varchar(200) | - | Patient name (denormalized for quick display) |
| `patient_email` | varchar(255) | - | Contact email for notifications |
| `patient_phone` | varchar(32) | - | Contact phone |
| `start_at_utc` | datetime | `_utc` | Appointment start time (UTC) - denormalized from slot |
| `end_at_utc` | datetime | `_utc` | Appointment end time (UTC) - denormalized from slot |
| `status` | enum | - | 'scheduled', 'completed', 'cancelled', 'no_show' |
| `notes` | text | - | Appointment notes, reason for visit, instructions |
| `scheduled_at_utc` | datetime | `_utc` | When the appointment was booked (UTC) |

**Status Lifecycle:**
```
scheduled → completed
    ↓
cancelled / no_show
Key Points:

Times denormalized from slot for query performance (avoid joins)
Patient info denormalized for display without external system lookup
All state changes logged in tbl_appointment_event


tbl_appointment_event
Purpose: Complete immutable audit trail of all appointment changes.
ColumnTypeDescriptionappointment_idbigintWhich appointment this event is forevent_typeenum'created', 'rescheduled', 'cancelled', 'completed', 'no_show'from_slot_idbigintFor reschedule: original slotto_slot_idbigintFor reschedule: new slotreasonvarchar(500)Why the change happened (e.g., "Patient request", "Emergency", "Weather")
Examples:
Creation:
sql(appointment_id=1, event_type='created', from_slot_id=NULL, to_slot_id=NULL)
Reschedule:
sql(appointment_id=1, event_type='rescheduled', from_slot_id=123, to_slot_id=456, 
 reason='Patient requested later time')
Cancellation:
sql(appointment_id=1, event_type='cancelled', reason='Patient called to cancel')
```

**Key Points:**
- Immutable log (insert-only, never update/delete)
- Enables full history reconstruction
- Supports analytics (cancellation rates, no-show patterns, etc.)
- Critical for dispute resolution and auditing

---

## Workflows

### 1. Slot Generation Workflow
```
┌─────────────────────────────────────────────────────────────┐
│ SLOT GENERATION PROCESS                                      │
└─────────────────────────────────────────────────────────────┘

1. CREATE BATCH JOB
   INSERT INTO tbl_slot_generation_batch 
   (org_id, practitioner_id, from_date_loc, to_date_loc, status)
   VALUES (1, 5, '2025-03-01', '2025-03-31', 'pending')

2. FOR EACH DATE IN RANGE:
   
   a. GET ACTIVE TEMPLATE
      - Check tbl_working_schedule_template
      - effective_from_date_loc <= current_date <= effective_to_date_loc
   
   b. GET WINDOWS FOR DAY OF WEEK
      - Query tbl_working_schedule_window
      - Get all time windows for this day
   
   c. CHECK ORG NON-WORKING DAY
      - Query tbl_org_non_working_day
      - If date falls in range:
        → Check tbl_practitioner_non_working_day_override
        → If no override: SKIP this date
        → If override exists: Use custom times or full schedule
   
   d. APPLY AVAILABILITY OVERRIDES
      - Query tbl_practitioner_availability_override
      - is_available=false: Remove those time windows
      - is_available=true: Add those time windows
   
   e. GENERATE SLOTS FROM WINDOWS
      - For each window:
        → Combine date + time (local timezone)
        → Convert to UTC
        → Slice into slot_duration_minutes chunks
        → Apply buffer_before and buffer_after
        → INSERT INTO tbl_slot

3. UPDATE BATCH STATUS
   UPDATE tbl_slot_generation_batch
   SET status='completed', slots_generated=500, completed_at_utc=NOW()
```

**Example:**
```
Date: 2025-03-15 (Wednesday)
Practitioner: Dr. Smith (timezone: America/New_York)

Template: "Regular Schedule"
  - Slot duration: 30 min
  - Buffer before: 5 min
  - Buffer after: 10 min

Windows: 
  - Wednesday 09:00-12:00 (3 hours)
  - Wednesday 14:00-18:00 (4 hours)

Org Non-Working: None

Availability Override: None

RESULT:
  09:00-09:30 (30 min slot)
  09:30-10:00
  10:00-10:30
  10:30-11:00
  11:00-11:30
  11:30-12:00
  
  14:00-14:30
  14:30-15:00
  ... (until 18:00)
  
  Total: 14 slots for this day

All times converted to UTC before insert:
  start_at_utc='2025-03-15 14:00:00' (9 AM EST = 2 PM UTC)
```

---

### 2. Booking Workflow
```
┌─────────────────────────────────────────────────────────────┐
│ BOOKING PROCESS (With Hold)                                 │
└─────────────────────────────────────────────────────────────┘

STEP 1: FIND AVAILABLE SLOTS
  SELECT * FROM tbl_slot
  WHERE practitioner_id = 5
    AND start_at_utc >= '2025-03-15 00:00:00'
    AND status = 'available'
    AND capacity_booked < capacity_total

STEP 2: PLACE HOLD (Transaction)
  -- Insert hold
  INSERT INTO tbl_slot_hold 
  (slot_id, hold_token, patient_ref, expires_at_utc)
  VALUES (123, UUID(), 'patient-456', NOW() + INTERVAL 10 MINUTE)
  
  -- Update slot capacity
  UPDATE tbl_slot
  SET capacity_held = capacity_held + 1,
      status = CASE 
        WHEN capacity_held + capacity_booked + 1 >= capacity_total 
        THEN 'held' 
        ELSE 'available' 
      END
  WHERE id = 123
    AND capacity_held + capacity_booked < capacity_total
  
  -- Check rows affected = 1 (prevents race condition)

STEP 3: PATIENT COMPLETES PAYMENT (Transaction)
  -- Remove hold
  DELETE FROM tbl_slot_hold WHERE hold_token = ?
  
  -- Update slot
  UPDATE tbl_slot
  SET capacity_held = capacity_held - 1,
      capacity_booked = capacity_booked + 1,
      status = CASE 
        WHEN capacity_booked + 1 >= capacity_total 
        THEN 'booked' 
        ELSE 'available' 
      END
  WHERE id = 123
  
  -- Create appointment
  INSERT INTO tbl_appointment
  (practitioner_id, slot_id, patient_ref, patient_name, 
   start_at_utc, end_at_utc, status)
  VALUES (5, 123, 'patient-456', 'John Doe',
          '2025-03-15 14:00:00', '2025-03-15 14:30:00', 'scheduled')
  
  -- Log event
  INSERT INTO tbl_appointment_event
  (appointment_id, event_type)
  VALUES (LAST_INSERT_ID(), 'created')

STEP 4: IF PAYMENT FAILS
  -- Hold expires automatically after 10 minutes
  -- Background job cleans up expired holds
```

---

### 3. Reschedule Workflow
```
┌─────────────────────────────────────────────────────────────┐
│ RESCHEDULING PROCESS                                         │
└─────────────────────────────────────────────────────────────┘

Transaction:

1. FIND NEW SLOT
   SELECT * FROM tbl_slot
   WHERE id = 456 AND status = 'available'

2. UPDATE APPOINTMENT
   UPDATE tbl_appointment
   SET slot_id = 456,
       start_at_utc = '2025-03-20 14:00:00',
       end_at_utc = '2025-03-20 14:30:00'
   WHERE id = 1

3. RELEASE OLD SLOT
   UPDATE tbl_slot
   SET capacity_booked = capacity_booked - 1,
       status = CASE 
         WHEN capacity_booked - 1 = 0 THEN 'available'
         ELSE status 
       END
   WHERE id = 123

4. BOOK NEW SLOT
   UPDATE tbl_slot
   SET capacity_booked = capacity_booked + 1,
       status = CASE 
         WHEN capacity_booked + 1 >= capacity_total 
         THEN 'booked' 
         ELSE 'available' 
       END
   WHERE id = 456

5. LOG EVENT
   INSERT INTO tbl_appointment_event
   (appointment_id, event_type, from_slot_id, to_slot_id, reason)
   VALUES (1, 'rescheduled', 123, 456, 'Patient request')
```

---

### 4. Cancellation Workflow
```
┌─────────────────────────────────────────────────────────────┐
│ CANCELLATION PROCESS                                         │
└─────────────────────────────────────────────────────────────┘

Transaction:

1. UPDATE APPOINTMENT STATUS
   UPDATE tbl_appointment
   SET status = 'cancelled'
   WHERE id = 1

2. RELEASE SLOT CAPACITY
   UPDATE tbl_slot
   SET capacity_booked = capacity_booked - 1,
       status = CASE 
         WHEN capacity_booked - 1 + capacity_held = 0 
         THEN 'available'
         WHEN capacity_booked - 1 + capacity_held >= capacity_total 
         THEN 'booked'
         ELSE status 
       END
   WHERE id = 123

3. LOG EVENT
   INSERT INTO tbl_appointment_event
   (appointment_id, event_type, reason)
   VALUES (1, 'cancelled', 'Patient called to cancel')

4. OPTIONAL: NOTIFY WAITLIST
   -- Check tbl_waitlist (if implemented)
   -- Send notification to next person in line

Timezone Handling
Naming Convention
SuffixMeaningExample Fields_utcStored in UTCstart_at_utc, created_at_utc, expires_at_utc_locStored in local timezone (org or practitioner)start_date_loc, start_time_loc, start_datetime_locNo suffixContext-dependent or no timezoneduration_minutes, day_of_week, name
Conversion Rules
During Slot Generation:
Local Schedule → UTC Slots

1. Get practitioner timezone (or fallback to org timezone)
2. Combine date_loc + time_loc → local datetime
3. Convert local datetime → UTC datetime
4. Store in tbl_slot.start_at_utc

Example3 / 3RetryRKContinueExample:
Date: 2025-03-15 (local)
Window: 09:00-12:00 (local time in America/New_York)
Slot 1:
Local: 2025-03-15 09:00:00 (EST)
UTC:   2025-03-15 14:00:00
Slot 2:
Local: 2025-03-15 09:30:00 (EST)
UTC:   2025-03-15 14:30:00

**During Display to User:**
```
UTC Slots → Local Display

1. Get slot.start_at_utc from database
2. Get practitioner timezone
3. Convert UTC → local timezone for display
4. Show to user in their familiar timezone

Example:
  Slot start_at_utc: 2025-03-15 14:00:00 (UTC)
  Practitioner TZ: America/New_York
  Display: March 15, 2025 at 9:00 AM EST
```

---

## Key Design Patterns

### 1. Separation of Concerns

**Configuration (Local Timezone):**
- Organization settings
- Working schedules
- Holidays
- Date ranges

**Runtime (UTC):**
- Generated slots
- Bookings
- Holds
- Audit timestamps

### 2. Pre-Generation vs Runtime

**Pre-Generated:**
- All slots created in advance (batch job)
- Fast queries (no complex calculation at query time)
- Predictable performance

**NOT Runtime:**
- Slots are NOT calculated when user searches
- This ensures consistent UX and prevents timeout issues

### 3. Capacity Management

**Database-Level Constraints:**
```sql
check (capacity_held + capacity_booked <= capacity_total)
```
- Prevents overbooking at database level
- Race condition protection
- No application logic can bypass this

### 4. Audit Trail Pattern

**Immutable Event Log:**
- Never UPDATE or DELETE events
- Only INSERT new events
- Full history reconstruction possible
- Enables time-travel queries

### 5. Denormalization for Performance

**Slots:**
- Stores `start_at_utc`, `end_at_utc` (could be calculated from duration)
- Stores `duration_minutes` (could be looked up from template)
- Reason: Query performance - no joins needed

**Appointments:**
- Stores patient name, email, phone (could be looked up from patient system)
- Stores `start_at_utc`, `end_at_utc` (could be looked up from slot)
- Reason: Display appointments without joining multiple tables

---

## Common Queries

### Find Available Slots for Booking
```sql
-- Find slots for a practitioner on a specific date range
SELECT 
  s.id,
  s.start_at_utc,
  s.end_at_utc,
  s.duration_minutes,
  s.capacity_total - (s.capacity_held + s.capacity_booked) as available_capacity
FROM tbl_slot s
WHERE s.practitioner_id = 5
  AND s.start_at_utc >= '2025-03-15 00:00:00'
  AND s.start_at_utc < '2025-03-16 00:00:00'
  AND s.status IN ('available', 'held')
  AND (s.capacity_held + s.capacity_booked) < s.capacity_total
ORDER BY s.start_at_utc
LIMIT 50;
```

### Get Practitioner's Schedule for a Week
```sql
-- Get all appointments for practitioner for next 7 days
SELECT 
  a.id,
  a.patient_name,
  a.start_at_utc,
  a.end_at_utc,
  a.status,
  s.status as slot_status
FROM tbl_appointment a
JOIN tbl_slot s ON s.id = a.slot_id
WHERE a.practitioner_id = 5
  AND a.start_at_utc >= NOW()
  AND a.start_at_utc < NOW() + INTERVAL 7 DAY
  AND a.status IN ('scheduled', 'completed')
ORDER BY a.start_at_utc;
```

### Check if Date is Organization Holiday
```sql
-- Check if specific date is a non-working day
SELECT * FROM tbl_org_non_working_day
WHERE org_id = 1
  AND '2025-12-25' BETWEEN start_date_loc AND end_date_loc;

-- Check recurring holidays (any year)
SELECT * FROM tbl_org_non_working_day
WHERE org_id = 1
  AND is_recurring = true
  AND MONTH(start_date_loc) = MONTH('2025-12-25')
  AND DAY(start_date_loc) = DAY('2025-12-25');
```

### Get Practitioner Availability for a Day
```sql
-- Get all working windows for Monday
SELECT 
  wsw.start_time_loc,
  wsw.end_time_loc
FROM tbl_working_schedule_window wsw
JOIN tbl_working_schedule_template wst ON wst.id = wsw.template_id
WHERE wst.practitioner_id = 5
  AND wst.is_active = true
  AND wsw.day_of_week = 1  -- Monday
  AND '2025-03-15' BETWEEN wst.effective_from_date_loc 
                       AND COALESCE(wst.effective_to_date_loc, '9999-12-31')
ORDER BY wsw.start_time_loc;
```

### Check if Practitioner Has Override on Holiday
```sql
-- Check if practitioner is working on a specific org holiday
SELECT pnwdo.*
FROM tbl_practitioner_non_working_day_override pnwdo
JOIN tbl_org_non_working_day onwd ON onwd.id = pnwdo.org_non_working_day_id
WHERE pnwdo.practitioner_id = 5
  AND onwd.org_id = 1
  AND '2025-12-25' BETWEEN onwd.start_date_loc AND onwd.end_date_loc
  AND (
    pnwdo.override_start_date_loc IS NULL  -- Works entire period
    OR '2025-12-25' BETWEEN pnwdo.override_start_date_loc 
                        AND pnwdo.override_end_date_loc
  );
```

### Get Appointment History with Events
```sql
-- Full appointment history with all events
SELECT 
  a.id,
  a.patient_name,
  a.start_at_utc,
  a.status as current_status,
  ae.event_type,
  ae.reason,
  ae.created_at_utc as event_time
FROM tbl_appointment a
JOIN tbl_appointment_event ae ON ae.appointment_id = a.id
WHERE a.id = 123
ORDER BY ae.created_at_utc;
```

### Find Slots About to Expire (Hold Cleanup)
```sql
-- Find expired holds for cleanup
SELECT 
  sh.id,
  sh.slot_id,
  sh.expires_at_utc
FROM tbl_slot_hold sh
WHERE sh.expires_at_utc < NOW();

-- Cleanup transaction
BEGIN;
  -- Release capacity
  UPDATE tbl_slot s
  SET capacity_held = capacity_held - 1,
      status = CASE 
        WHEN capacity_booked + capacity_held - 1 = 0 THEN 'available'
        ELSE status 
      END
  WHERE id IN (SELECT slot_id FROM tbl_slot_hold WHERE expires_at_utc < NOW());
  
  -- Delete expired holds
  DELETE FROM tbl_slot_hold WHERE expires_at_utc < NOW();
COMMIT;
```

### Get Generation Batch Statistics
```sql
-- Monitor slot generation jobs
SELECT 
  sgb.id,
  sgb.from_date_loc,
  sgb.to_date_loc,
  sgb.status,
  sgb.slots_generated,
  TIMESTAMPDIFF(SECOND, sgb.started_at_utc, sgb.completed_at_utc) as duration_seconds,
  u.name as practitioner_name
FROM tbl_slot_generation_batch sgb
LEFT JOIN tbl_practitioner p ON p.id = sgb.practitioner_id
LEFT JOIN tbl_user u ON u.id = p.user_id
WHERE sgb.org_id = 1
ORDER BY sgb.created_at_utc DESC
LIMIT 20;
```

---

## Business Rules Summary

### Slot Generation Rules

1. **Priority Order:**
   - Org non-working days (blocks availability by default)
   - Practitioner non-working day overrides (can restore availability)
   - Regular schedule templates (define base availability)
   - Practitioner availability overrides (add/remove specific periods)

2. **Timezone Handling:**
   - All business logic in local timezone
   - All stored slots in UTC
   - Conversion happens once during generation

3. **Buffer Application:**
   - Buffers are NOT stored in slot table
   - Buffers prevent back-to-back booking
   - Example: 30-min slot + 5-min before + 10-min after = 45 min total busy time

4. **Capacity:**
   - Default capacity = 1 (one patient per slot)
   - Can be > 1 for group sessions
   - Held + Booked cannot exceed Total

### Booking Rules

1. **Hold Duration:**
   - Typically 10-15 minutes
   - Prevents others from booking while payment processing
   - Auto-expires if not confirmed

2. **Overbooking Prevention:**
   - Database constraint enforces capacity limits
   - Race condition handled by transaction + row locking
   - Failed bookings must be handled gracefully

3. **Reschedule:**
   - Releases old slot capacity
   - Books new slot atomically
   - Full audit trail maintained

4. **Cancellation:**
   - Releases slot capacity immediately
   - Slot becomes available for others
   - Cancellation reason tracked

---

## Extension Points

### Future Features (Not in Schema)

**1. Waitlist Management:**
```sql
create table tbl_waitlist_entry (
  id              bigint unsigned primary key auto_increment,
  practitioner_id bigint unsigned not null,
  patient_ref     varchar(64) not null,
  preferred_date  date not null,
  priority        smallint not null default 0,
  created_at_utc  datetime not null default current_timestamp
);
```

**2. Recurring Appointments:**
```sql
create table tbl_recurring_appointment_pattern (
  id              bigint unsigned primary key auto_increment,
  practitioner_id bigint unsigned not null,
  patient_ref     varchar(64) not null,
  frequency       enum('weekly','biweekly','monthly') not null,
  day_of_week     tinyint unsigned null,
  preferred_time  time not null,
  start_date_loc  date not null,
  end_date_loc    date null
);
```

**3. Patient Preferences:**
```sql
create table tbl_patient_preference (
  id                bigint unsigned primary key auto_increment,
  patient_ref       varchar(64) not null,
  preferred_days    set('mon','tue','wed','thu','fri','sat','sun'),
  preferred_time_start time null,
  preferred_time_end   time null,
  preferred_practitioner_id bigint unsigned null
);
```

**4. Notification Queue:**
```sql
create table tbl_notification (
  id              bigint unsigned primary key auto_increment,
  appointment_id  bigint unsigned not null,
  notification_type enum('confirmation','reminder','cancellation') not null,
  scheduled_at_utc datetime not null,
  sent_at_utc     datetime null,
  status          enum('pending','sent','failed') not null default 'pending'
);
```

**5. Payment Integration:**
```sql
create table tbl_appointment_payment (
  id              bigint unsigned primary key auto_increment,
  appointment_id  bigint unsigned not null,
  amount          decimal(10,2) not null,
  currency        char(3) not null,
  payment_method  varchar(50) not null,
  transaction_id  varchar(100) not null,
  status          enum('pending','completed','refunded') not null,
  paid_at_utc     datetime null
);
```

---

## Performance Considerations

### Indexes Explained

**tbl_slot:**
- `(practitioner_id, start_at_utc, status)`: Primary lookup for available slots
- `(status, start_at_utc)`: Org-wide slot availability queries
- `UNIQUE (practitioner_id, start_at_utc)`: Prevents duplicate slot generation

**tbl_appointment:**
- `(practitioner_id, start_at_utc)`: Practitioner's schedule view
- `(patient_ref, start_at_utc)`: Patient's appointment history
- `(status)`: Filter by appointment status

**tbl_org_non_working_day:**
- `(org_id, start_date_loc, end_date_loc)`: Date range lookups during generation

**tbl_practitioner_non_working_day_override:**
- `(practitioner_id, override_start_date_loc, override_end_date_loc)`: Date range lookups
- `(practitioner_id)`: All overrides for a practitioner

### Query Optimization Tips

1. **Avoid N+1 Queries:**
```sql
-- Bad: Query slots, then query practitioner for each
SELECT * FROM tbl_slot WHERE ...;
-- Then for each: SELECT * FROM tbl_practitioner WHERE id = ?;

-- Good: Join once
SELECT s.*, p.*, u.name
FROM tbl_slot s
JOIN tbl_practitioner p ON p.id = s.practitioner_id
JOIN tbl_user u ON u.id = p.user_id
WHERE ...;
```

2. **Limit Date Ranges:**
```sql
-- Always use bounded date ranges
WHERE start_at_utc >= '2025-03-01 00:00:00'
  AND start_at_utc < '2025-04-01 00:00:00'  -- Use <, not <=

-- Avoid open-ended queries
-- Bad: WHERE start_at_utc >= NOW()
-- Good: WHERE start_at_utc >= NOW() AND start_at_utc < NOW() + INTERVAL 30 DAY
```

3. **Use Covering Indexes:**
```sql
-- Query only needs these columns
SELECT id, start_at_utc, status FROM tbl_slot WHERE practitioner_id = ?;

-- Index covers the query (no table lookup needed)
INDEX (practitioner_id, start_at_utc, status)
```

---

## Data Integrity

### Foreign Key Constraints

All relationships have foreign keys to maintain referential integrity:

- `tbl_user.org_id` → `tbl_org.id`
- `tbl_practitioner.user_id` → `tbl_user.id`
- `tbl_org_non_working_day.org_id` → `tbl_org.id`
- `tbl_practitioner_non_working_day_override.practitioner_id` → `tbl_practitioner.id`
- `tbl_practitioner_non_working_day_override.org_non_working_day_id` → `tbl_org_non_working_day.id`
- `tbl_working_schedule_template.practitioner_id` → `tbl_practitioner.id`
- `tbl_working_schedule_window.template_id` → `tbl_working_schedule_template.id` (CASCADE DELETE)
- `tbl_practitioner_availability_override.practitioner_id` → `tbl_practitioner.id`
- `tbl_slot.practitioner_id` → `tbl_practitioner.id`
- `tbl_slot.slot_generation_batch_id` → `tbl_slot_generation_batch.id`
- `tbl_slot_hold.slot_id` → `tbl_slot.id` (CASCADE DELETE)
- `tbl_appointment.practitioner_id` → `tbl_practitioner.id`
- `tbl_appointment.slot_id` → `tbl_slot.id`
- `tbl_appointment_event.appointment_id` → `tbl_appointment.id`

### Check Constraints

**Capacity Validation:**
```sql
check (capacity_held + capacity_booked <= capacity_total)
```
Prevents overbooking at database level.

**Date/Time Validation:**
```sql
check (end_at_utc > start_at_utc)
check (end_date_loc >= start_date_loc)
check (end_time_loc > start_time_loc)
check (end_datetime_loc >= start_datetime_loc)
```
Ensures end is always after start.

**Day of Week Validation:**
```sql
check (day_of_week between 0 and 6)
```
Ensures valid day values.

### Unique Constraints

**Prevent Duplicates:**
- `(org_id, email)` in tbl_user: Same email can't exist twice in same org
- `(user_id)` in tbl_practitioner: One user can only be one practitioner
- `(practitioner_id, start_at_utc)` in tbl_slot: No duplicate slots
- `(hold_token)` in tbl_slot_hold: Each hold has unique token
- `(practitioner_id, org_non_working_day_id, override_start_date_loc)` in overrides: No duplicate overrides

---

## Maintenance Operations

### Regular Cleanup Jobs

**1. Expire Old Holds (Run every 1-5 minutes):**
```sql
BEGIN;
  UPDATE tbl_slot s
  JOIN tbl_slot_hold sh ON sh.slot_id = s.id
  SET s.capacity_held = s.capacity_held - 1,
      s.status = CASE 
        WHEN s.capacity_booked + s.capacity_held - 1 = 0 THEN 'available'
        ELSE s.status 
      END
  WHERE sh.expires_at_utc < NOW();
  
  DELETE FROM tbl_slot_hold WHERE expires_at_utc < NOW();
COMMIT;
```

**2. Mark No-Shows (Run after appointment end time + grace period):**
```sql
UPDATE tbl_appointment
SET status = 'no_show'
WHERE status = 'scheduled'
  AND end_at_utc < NOW() - INTERVAL 15 MINUTE;  -- 15 min grace period

-- Log events
INSERT INTO tbl_appointment_event (appointment_id, event_type)
SELECT id, 'no_show'
FROM tbl_appointment
WHERE status = 'no_show'
  AND id NOT IN (SELECT appointment_id FROM tbl_appointment_event WHERE event_type = 'no_show');
```

**3. Archive Old Slots (Monthly):**
```sql
-- Move completed/cancelled slots older than 6 months to archive table
INSERT INTO tbl_slot_archive
SELECT * FROM tbl_slot
WHERE status IN ('cancelled', 'booked')
  AND end_at_utc < NOW() - INTERVAL 6 MONTH;

DELETE FROM tbl_slot
WHERE status IN ('cancelled', 'booked')
  AND end_at_utc < NOW() - INTERVAL 6 MONTH;
```

**4. Generate Future Slots (Daily):**
```sql
-- Generate slots for next 60 days if not already generated
INSERT INTO tbl_slot_generation_batch (org_id, from_date_loc, to_date_loc, status)
SELECT 
  o.id,
  CURRENT_DATE + INTERVAL 60 DAY,
  CURRENT_DATE + INTERVAL 90 DAY,
  'pending'
FROM tbl_org o
WHERE NOT EXISTS (
  SELECT 1 FROM tbl_slot_generation_batch sgb
  WHERE sgb.org_id = o.id
    AND sgb.to_date_loc >= CURRENT_DATE + INTERVAL 60 DAY
    AND sgb.status IN ('completed', 'running')
);
```

---

## Error Handling

### Common Error Scenarios

**1. Double Booking (Race Condition):**
```sql
-- Transaction with row locking
BEGIN;
  SELECT * FROM tbl_slot 
  WHERE id = 123 
  FOR UPDATE;  -- Lock the row
  
  -- Check capacity
  IF capacity_held + capacity_booked >= capacity_total THEN
    ROLLBACK;
    RETURN 'Slot no longer available';
  END IF;
  
  -- Proceed with booking
  UPDATE tbl_slot SET capacity_held = capacity_held + 1 WHERE id = 123;
COMMIT;
```

**2. Hold Expiry During Payment:**
```sql
-- Check if hold still exists before confirming
BEGIN;
  SELECT * FROM tbl_slot_hold 
  WHERE hold_token = ? AND expires_at_utc > NOW()
  FOR UPDATE;
  
  IF NOT FOUND THEN
    ROLLBACK;
    RETURN 'Hold expired, please select slot again';
  END IF;
  
  -- Proceed with booking
COMMIT;
```

**3. Overlapping Schedules:**
```sql
-- Prevent overlapping templates for same practitioner
SELECT * FROM tbl_working_schedule_template
WHERE practitioner_id = ?
  AND is_active = true
  AND (
    (effective_from_date_loc <= ? AND 
     (effective_to_date_loc IS NULL OR effective_to_date_loc >= ?))
    OR
    (effective_from_date_loc >= ? AND effective_from_date_loc <= ?)
  );

IF FOUND THEN
  RETURN 'Overlapping schedule exists';
END IF;
```

---

## Best Practices

### 1. Always Use Transactions

Critical operations that modify multiple tables:
- Booking (slot + appointment + event)
- Rescheduling (old slot + new slot + appointment + event)
- Cancellation (slot + appointment + event)
- Hold placement (slot + hold)

### 2. Handle Timezones Consistently

- Store in `_loc` fields: Use practitioner/org timezone
- Store in `_utc` fields: Always convert to UTC first
- Display to users: Convert UTC back to their local timezone
- Never mix UTC and local times in calculations

### 3. Validate at Multiple Levels

- Database: Check constraints, foreign keys, unique constraints
- Application: Business rule validation before database
- API: Input validation at entry point

### 4. Index for Your Query Patterns

- Index columns used in WHERE clauses
- Index columns used in JOIN conditions
- Consider covering indexes for frequent queries
- Monitor slow queries and add indexes as needed

### 5. Denormalize for Performance, Normalize for Integrity

- Denormalize: Slot times in appointments (fast display)
- Normalize: Patient data in separate system (single source of truth)
- Balance: Based on read vs write frequency

---

## Summary

This schema provides a complete, production-ready slot management system with:

✅ **Multi-tenant support** with organization isolation  
✅ **Flexible scheduling** with seasonal patterns and date ranges  
✅ **Holiday management** with org-wide and per-practitioner overrides  
✅ **Timezone-aware** with clear UTC/local separation  
✅ **Pre-generated slots** for predictable performance  
✅ **Capacity management** with database-level overbooking prevention  
✅ **Complete audit trail** for all appointment changes  
✅ **Hold mechanism** for payment processing  
✅ **Extensible design** for future features  

The system handles complex real-world scenarios including:
- Doctors available only certain months
- Multi-day holidays with partial overrides
- Part-time practitioners with irregular schedules
- Multiple time windows per day
- Group sessions with capacity > 1
- Rescheduling and cancellation workflows
- Full appointment lifecycle management

All while maintaining data integrity, query performance, and operational simplicity.