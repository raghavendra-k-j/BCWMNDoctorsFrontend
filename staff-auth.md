# Feature Implementation Documentation

# Core Decisions Taken for the sake of simplicity
- all verifications will be done via code only. No links will be sent



## Staff Authentication Features to be Implemented

### Core Authentication Features
- **Staff Login**: Implement secure login functionality for staff members
- **Forgotten Password**: Allow staff to request password reset via email
- **Reset Password**: Enable password reset through secure token-based system
- **Change Password Option**: Provide interface for logged-in staff to change their password
- **First Time Password Reset Option**: Force password change on initial login for new staff accounts

### Security Features to be Integrated
- **Login Attempts Limiting**: Implement rate limiting to prevent brute force attacks
- **CAPTCHA Integration**: Add reCAPTCHA or similar to prevent automated login attempts
- **OTP Limits for Email**: Set limits on OTP (One-Time Password) requests to prevent email spam/abuse
- **Terms and Conditions Acceptance**: Require staff to accept terms and conditions during login

## Definitions and Conditions
- Each `staff` has one to one relation with the `branch` and `branch` has many to one relation with the `facility`.
- Staff Details are stored in facility_staff table.
- Staff password is stored in `password_hash` column with varchar(255) datatype.
- For encrypting passwords, use bcrypt hashing algorithm.
- Password reset tokens should be time-limited. Time is configurable via environment variable.(Default is 1 hour)
- OTP for email should be time-limited. Time is configurable via environment variable.(Default is 5 minutes per OTP)

# Implementation Plan


## Assummptions for Clarity
- Consider these assumtions are correct for now and implement the functionality accordingly.
- We may have to change some things in the implementation if the requirement in the brach and facility relation changes. So please keep that in mind and write the code in modular way so that things like email sending, OTP generation, Link Generation, Authentication Token.


## For your information
- Sentiacare Team will create facility using our internal endpoint.
- While creating the facility, we provide the facility name, admin email and admin password.
- The facility creation endpoint will do the following things.
    - Create the facility in the `facility` table.
    - Create the branch in the `facility_branch` table and link it to the facility.
    - Create the role in the `staff_role` table with the name `Admin` and all permissions are assigned to that role.
    



# For me to understand the flow
1. Enter the email of the user in the forgot password page.
2. An otp is generated and sent to the email.
3. user enters the otp and reset the 

















## Implementation Details
- 

