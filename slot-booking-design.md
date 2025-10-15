# Final Slot Management Schema (UTC/LOC suffix convention)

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

---

# Naming Convention Summary

## Clear UTC/LOC Suffix Rules

| Field Type | Suffix | Example |
|------------|--------|---------|
| **UTC datetime** | `_utc` | `start_at_utc`, `created_at_utc`, `expires_at_utc` |
| **Local datetime** | `_loc` | `start_datetime_loc`, `end_datetime_loc` |
| **Local date** | `_loc` | `start_date_loc`, `end_date_loc`, `from_date_loc` |
| **Local time** | `_loc` | `start_time_loc`, `end_time_loc` |

---

# Complete Field Changes

### tbl_org_non_working_day
- `start_date` → `start_date_loc`
- `end_date` → `end_date_loc`
- `start_time` → `start_time_loc`
- `end_time` → `end_time_loc`

### tbl_practitioner_non_working_day_override
- `start_time` → `start_time_loc`
- `end_time` → `end_time_loc`
- `override_start_date` → `override_start_date_loc`
- `override_end_date` → `override_end_date_loc`

### tbl_working_schedule_template
- `effective_from_date` → `effective_from_date_loc`
- `effective_to_date` → `effective_to_date_loc`

### tbl_working_schedule_window
- `start_time` → `start_time_loc`
- `end_time` → `end_time_loc`

### tbl_practitioner_availability_override
- `start_datetime_local` → `start_datetime_loc`
- `end_datetime_local` → `end_datetime_loc`

### tbl_slot_generation_batch
- `from_date` → `from_date_loc`
- `to_date` → `to_date_loc`

---

# Timezone Context for Each Field

## Local Timezone Fields (_loc)

**Business Logic & Configuration:**
```sql
-- Organization holidays in org's local timezone
tbl_org_non_working_day.start_date_loc = '2025-12-25'  -- Christmas in org timezone

-- Working hours in practitioner's local timezone
tbl_working_schedule_window.start_time_loc = '09:00'  -- 9 AM in practitioner timezone

-- Date ranges for schedules in practitioner's local timezone
tbl_working_schedule_template.effective_from_date_loc = '2025-01-01'

-- Personal leaves in practitioner's local timezone
tbl_practitioner_availability_override.start_datetime_loc = '2025-03-15 09:00:00'

-- Batch generation dates in org/practitioner timezone
tbl_slot_generation_batch.from_date_loc = '2025-03-01'
```

## UTC Timezone Fields (_utc)

**Slots, Bookings & Audit:**
```sql
-- All slots stored in UTC
tbl_slot.start_at_utc = '2025-03-15 14:00:00'

-- All appointments stored in UTC
tbl_appointment.start_at_utc = '2025-03-15 14:00:00'

-- Expiry times in UTC
tbl_slot_hold.expires_at_utc = '2025-03-15 14:10:00'

-- All audit timestamps in UTC
tbl_appointment_event.created_at_utc = '2025-03-15 14:05:23'
```

---

# Usage Examples

## Example 1: Create Holiday (Local Date)

```sql
-- Christmas in org's local timezone (America/New_York)
INSERT INTO tbl_org_non_working_day VALUES
(1, 1, '2025-12-25', '2025-12-25', 'Christmas', false, true, null, null, NOW(), NOW());

-- Ramadan with local dates
INSERT INTO tbl_org_non_working_day VALUES
(2, 1, '2025-03-01', '2025-03-30', 'Ramadan', true, true, null, null, NOW(), NOW());
```

## Example 2: Create Schedule (Local Times)

```sql
-- Schedule with local dates
INSERT INTO tbl_working_schedule_template VALUES
(1, 1, 'Regular Schedule', '2025-01-01', '2025-12-31', 30, 5, 10, true, NOW(), NOW());

-- Windows with local times
INSERT INTO tbl_working_schedule_window VALUES
(1, 1, 1, '09:00', '12:00', NOW()),  -- Monday 9-12 local
(2, 1, 1, '14:00', '18:00', NOW());  -- Monday 2-6 local
```

## Example 3: Override with Local Dates

```sql
-- Practitioner works March 10-20 in local timezone
INSERT INTO tbl_practitioner_non_working_day_override VALUES
(1, 1, 1, null, null, '2025-03-10', '2025-03-20', 'Coverage period', NOW(), NOW());
```

## Example 4: Personal Leave (Local Datetime)

```sql
-- Vacation in practitioner's local timezone
INSERT INTO tbl_practitioner_availability_override VALUES
(1, 1, '2025-07-01 00:00:00', '2025-07-15 23:59:59', false, 'Summer vacation', NOW(), NOW());
```

## Example 5: Generate Slots (Local Dates → UTC Slots)

```sql
-- Generate slots for March in local date range
INSERT INTO tbl_slot_generation_batch VALUES
(1, 1, 1, '2025-03-01', '2025-03-31', 'pending', 0, null, null, null, NOW());

-- Generated slots are in UTC
INSERT INTO tbl_slot VALUES
(1, 1, 1, '2025-03-15 14:00:00', '2025-03-15 14:30:00', 30, 'available', 
 1, 0, 0, NOW(), NOW());
```

## Example 6: Query with Timezone Awareness

```sql
-- Find holidays on a specific local date
SELECT * FROM tbl_org_non_working_day
WHERE org_id = 1
  AND '2025-12-25' BETWEEN start_date_loc AND end_date_loc;

-- Find appointments on a specific UTC datetime
SELECT * FROM tbl_appointment
WHERE practitioner_id = 1
  AND start_at_utc >= '2025-03-15 00:00:00'
  AND start_at_utc < '2025-03-16 00:00:00';
```

---

# Slot Generation Logic (Timezone Conversion)

```python
def generate_slots_for_date(practitioner_id, date_loc):
    """
    date_loc: Local date (e.g., '2025-03-15' in practitioner timezone)
    """
    # Get practitioner timezone
    practitioner = get_practitioner(practitioner_id)
    tz = practitioner.timezone  # e.g., 'America/New_York'
    
    # Get template active for this local date
    template = query("""
        SELECT * FROM tbl_working_schedule_template
        WHERE practitioner_id = ?
          AND effective_from_date_loc <= ?
          AND (effective_to_date_loc IS NULL OR effective_to_date_loc >= ?)
    """, practitioner_id, date_loc, date_loc)
    
    # Get windows for day of week
    dow = get_day_of_week(date_loc)
    windows = query("""
        SELECT * FROM tbl_working_schedule_window
        WHERE template_id = ? AND day_of_week = ?
    """, template.id, dow)
    
    # Check org non-working days (local dates)
    org_nwd = query("""
        SELECT * FROM tbl_org_non_working_day
        WHERE org_id = ?
          AND start_date_loc <= ?
          AND end_date_loc >= ?
    """, practitioner.org_id, date_loc, date_loc)
    
    if org_nwd:
        # Check override
        override = query("""
            SELECT * FROM tbl_practitioner_non_working_day_override
            WHERE practitioner_id = ?
              AND org_non_working_day_id = ?
              AND (override_start_date_loc IS NULL 
                   OR ? BETWEEN override_start_date_loc AND override_end_date_loc)
        """, practitioner_id, org_nwd.id, date_loc)
        
        if not override:
            return []  # Not working
    
    # Check availability overrides (local datetime)
    overrides = query("""
        SELECT * FROM tbl_practitioner_availability_override
        WHERE practitioner_id = ?
          AND DATE(start_datetime_loc) <= ?
          AND DATE(end_datetime_loc) >= ?
    """, practitioner_id, date_loc, date_loc)
    
    # Generate slots from windows
    slots = []
    for window in windows:
        # Combine local date + local time
        local_start = f"{date_loc} {window.start_time_loc}"
        local_end = f"{date_loc} {window.end_time_loc}"
        
        # Convert to UTC
        start_utc = convert_to_utc(local_start, tz)
        end_utc = convert_to_utc(local_end, tz)
        
        # Create slots in UTC
        current_utc = start_utc
        while current_utc + template.slot_duration_minutes <= end_utc:
            slots.append({
                'start_at_utc': current_utc,
                'end_at_utc': current_utc + template.slot_duration_minutes
            })
            current_utc += template.slot_duration_minutes
    
    return slots
```

---

# Summary

## Crystal Clear Naming Convention

✅ **_utc suffix** = Field stores UTC datetime  
✅ **_loc suffix** = Field stores local date/time/datetime  
✅ **No confusion** = Every temporal field has explicit timezone indicator  

## Benefits

✅ **Self-documenting** - Field name tells you the timezone  
✅ **Type-safe** - Can't accidentally mix UTC and local times  
✅ **Easier debugging** - Know exactly what timezone each field uses  
✅ **Better code reviews** - Timezone handling is obvious  
✅ **Prevents bugs** - Can't forget timezone conversions  

---

**This is the final schema with clear UTC/LOC suffix convention! 🎉**


Example:
  Date: 2025-03-15 (local)
  Window: 09:00-12:00 (local time in America/New_York)
  
  Slot 1:
    Local: 2025-03-15 09:00:00 (EST)
    UTC:   2025-03-15 14:00:00
    
  Slot 2:
    Local: 2025-03-15 09:30:00 (EST)
    UTC:   2025-03-15 14:30:00
```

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