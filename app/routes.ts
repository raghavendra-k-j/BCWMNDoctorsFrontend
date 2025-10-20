/*
For adding more routes, please refer to the official documentation:
https://reactrouter.com/start/framework/routing
*/

import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
    layout("./features/app-shell/shell.tsx", [
        layout("./features/site-shell/shell.tsx", [
            index("./features/site/home/page.tsx"),
            route("design", "./features/design/shell/shell.tsx", [
                route("button", "./features/design/button/page.tsx"),
                route("input", "./features/design/input/page.tsx"),
                route("button-group", "./features/design/button-group/page.tsx"),
                route("input-group", "./features/design/input-group/page.tsx"),
                route("select-list", "./features/design/select-list/page.tsx"),
                route("radio-checkbox", "./features/design/radio-checkbox/page.tsx"),
                route("mobx-example", "./features/design/mobx-example/page.tsx")
            ])
        ]),
        layout("./features/webapp-shell/shell.tsx", [
            route("admin-login", "./features/auth/admin-login/page.tsx"),
            route("patient-login", "./features/auth/patient-login/page.tsx"),
            route("forgot-password", "./features/auth/forgot-password/page.tsx"),
            route("reset-password", "./features/auth/reset-password/page.tsx"),
            route("patient", "./features/patient-shell/shell.tsx", [
                index("./features/patient/home/redirect.tsx"),
                route("home", "./features/patient/home/page.tsx"),
                route("appointments", "./features/patient/appointments/page.tsx"),
                route("profile", "./features/patient/profile/page.tsx"),
                route("visits", "./features/patient/visits/page.tsx"),
                route("lab-records", "./features/patient/lab-records/page.tsx")
            ]),
            route("admin", "./features/admin-shell/shell.tsx", [
                index("./features/admin/home/redirect.tsx"),
                route("home", "./features/admin/home/page.tsx"),
                route("roles", "./features/admin/roles/page.tsx"),
                route("users", "./features/admin/users/shell.tsx", [
                    index("./features/admin/users/page.tsx"),
                    route("new", "./features/admin/new-user/page.tsx"),
                    route(":userId", "./features/admin/user-detail/layout.tsx", [
                        index("./features/admin/user-detail/redirect.tsx"),
                        route("profile", "./features/admin/user-detail/profile/page.tsx"),
                        route("availability", "./features/admin/user-detail/availability/page.tsx"),
                    ]),
                ]),
                route("upsertappointment", "./features/admin/upsert-appointment/page.tsx"),
                route("myappointments", "./features/admin/my-appointments/page.tsx"),
                route("appointments", "./features/admin/appointments/page.tsx"),
                route("appointments-list", "./features/admin/appointments-list/page.tsx"),
                route("availability-calendar", "./features/admin/availability-calendar/page.tsx"),
                route("upsertpatient", "./features/admin/upsert-patient/page.tsx"),
                route("patients", "./features/admin/patients/page.tsx"),
                route("facilities", "./features/admin/facilities/page.tsx"),
                route("slots", "./features/admin/slots/page.tsx"),
                route("new-appointment", "./features/admin/new-appointment/page.tsx"),
                route("settings", "./features/admin/settings/shell.tsx"),
                route("my-availability", "./features/admin/my-availability/page.tsx"),
                route("email-config", "./features/admin/email-config-settings/page.tsx"),
                route("sms-config","./features/email_template/SMSConfigurationForm.tsx"),
                route("whatsapp-config","./features/email_template/WhatsappConfigurationForm.tsx"),
                route("email-temp", "./features/email_template/email_temp_page.tsx"),
                route("email-templates", "./features/admin/email-template-new/page.tsx"),
                //route("email-template/:id/edit", "./features/admin/new-template/page.tsx"),
                route("new-template", "./features/new-template/page.tsx"),
                 route("email-list", "./features/admin/notifications_list/page.tsx"),
                route("sms-templates","./features/admin/sms-templates/page.tsx"),
                route("whatsapp-templates","./features/admin/whatsapp-templates/page.tsx"),
                route("sms-templates-create", "./features/admin/sms-templates/SmsTemplateCreate.tsx"),
                // edit route expects an id param
                route("sms-templates-edit/:id", "./features/admin/sms-templates/SmsTemplateEdit.tsx"),
                route("email-templates-new","./features/admin/email-templates/page.tsx"),
                route("email-templates-create", "./features/admin/email-templates/EmailTemplateCreate.tsx"),


            ])
        ])
    ]),

    
    route("*", "./features/site/not-found/page.tsx")
] satisfies RouteConfig;


