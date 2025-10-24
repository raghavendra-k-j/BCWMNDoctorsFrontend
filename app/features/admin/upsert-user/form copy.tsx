// import { Gender } from "@/domain/common/models/gender";
// import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
// import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
// import {
//     DetailPanelCard,
//     DetailPanelContent,
//     DetailPanelHeader,
//     DetailPanelTitle,
// } from "@/features/shared/components/card/detail-panel-card";
// import { ImageCropperDialog } from "@/features/shared/components/image-cropper";
// import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
// import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
// import { Button } from "@/ui/components/button";
// import { SelectField } from "@/ui/components/select-field";
// import { TextField } from "@/ui/components/text-field";
// import { cn } from "@/ui/utils/cn";
// import { UserCircle } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useState, type ReactNode } from "react";
// import { useDropzone } from "react-dropzone";
// import { UpsertUserContext, useUpsertUserStore } from "./context";
// import { UpsertUserStore } from "./store";

// export type UpsertUserFormProps = {
//     userDetails: UserDetails | null;
//     store: UpsertUserStore;
// }

// export function UpsertUserForm(props: UpsertUserFormProps) {

//     useEffect(() => {
//         props.store.loadInitData();
//     }, [props.store]);

//     return (
//         <UpsertUserContext.Provider value={props.store}>
//             The Main Content of the Upsert Form
//             {/* <Observer>
//                 {() => {
//                     if (store.initLoadState.isLoaded) {
//                         return (<FormContent
//                             containerClassName={props.containerClassName}
//                         />);
//                     }
//                     else if (store.initLoadState.isError) {
//                         const appError = store.initLoadState.error;
//                         return (<AdminPageError
//                             appError={appError}
//                             onRetry={() => store.loadInitData()}
//                         />);
//                     }
//                     return (<AdminPageLoader />);
//                 }}
//             </Observer> */}
//         </UpsertUserContext.Provider>
//     );
// }


// // function FormContent({ containerClassName }: { containerClassName?: string }) {
// //     return (<div className={cn("grid grid-cols-12 gap-4 p-4", containerClassName)}>
// //         <div className="col-span-3">
// //             <ProfilePictureView />
// //         </div>
// //         <div className="col-span-9 space-y-6">
// //             <BasicInformationView />
// //             <ProfessionalInformationView />
// //         </div>
// //     </div>);
// // }

// // function ProfilePictureView() {
// //     const store = useUpsertUserStore();
// //     return (<>
// //         <DetailPanelCard>
// //             <DetailPanelHeader>
// //                 <DetailPanelTitle>Profile Picture</DetailPanelTitle>
// //             </DetailPanelHeader>
// //             <DetailPanelContent className="flex flex-col gap-4 justify-center items-center p-4">
// //                 <ImageContainerView>
// //                     <Observer>
// //                         {() => {
// //                             const src = store.currentProfileImageSrc;
// //                             if (src) {
// //                                 return <PictureView src={src} />;
// //                             } else {
// //                                 return <NoPictureView />
// //                             }
// //                         }}
// //                     </Observer>
// //                 </ImageContainerView>
// //             </DetailPanelContent>
// //         </DetailPanelCard>
// //         <Observer>
// //             {() => {
// //                 return (<ImageCropperDialog
// //                     open={store.isEditPictureModelOpen}
// //                     onOpenChange={(isOpen) => {
// //                         store.setIsEditPictureModelOpen(isOpen);
// //                     }}
// //                     image={store.selectedPictureFile!}
// //                     onCropComplete={(blob) => store.handleEditImageCompleted(blob)}
// //                 />);
// //             }}
// //         </Observer>
// //     </>);
// // }

// // function ImageContainerView({ children }: { children: ReactNode }) {
// //     const store = useUpsertUserStore();

// //     const onFileDrop = (acceptedFiles: File[]) => {
// //         const file = acceptedFiles[0];
// //         if (!file) return;
// //         store.handleFileSelect(file);
// //     };

// //     const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
// //         onDrop: onFileDrop,
// //         maxFiles: 1,
// //         multiple: false,
// //     });

// //     return (<>
// //         <div className="w-full h-64 flex flex-col" {...getRootProps()}>
// //             <input {...getInputProps()} />
// //             {children}
// //         </div>
// //         <div className="flex flex-row gap-2">
// //             <Observer>
// //                 {() => {
// //                     const hasPicture = store.currentProfileImageSrc !== null;
// //                     return (
// //                         <>
// //                             <Button variant="outline" onClick={open} className={hasPicture ? "" : "w-full"}>
// //                                 {hasPicture ? "Change Picture" : "Choose Picture"}
// //                             </Button>
// //                             {hasPicture && (
// //                                 <Button variant="destructive" onClick={() => store.handleRemovePicture()}>Remove Picture</Button>
// //                             )}
// //                         </>
// //                     );
// //                 }}
// //             </Observer>
// //         </div>
// //     </>);
// // }



// // function PictureView({ src }: { src: string | File | null }) {
// //     const [imageSrc, setImageSrc] = useState<string | null>(null);

// //     useEffect(() => {
// //         if (src instanceof File) {
// //             const url = URL.createObjectURL(src);
// //             setImageSrc(url);
// //             return () => URL.revokeObjectURL(url);
// //         } else {
// //             setImageSrc(src);
// //         }
// //     }, [src]);

// //     if (!imageSrc) return null;

// //     return (<img src={imageSrc} alt="Profile Picture" className="size-full object-cover rounded-lg" />);
// // }

// // function NoPictureView() {
// //     return (<div className="cursor-pointer size-full flex flex-col gap-4 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-6">
// //         <UserCircle className="text-tertiary size-14" />
// //         <div className="text-sm font-medium text-secondary">Click here to upload or drag and drop an image here</div>
// //     </div>);
// // }


// // function BasicInformationView() {
// //     const store = useUpsertUserStore();
// //     return (<DetailPanelCard>
// //         <DetailPanelHeader>
// //             <DetailPanelTitle>Basic Information</DetailPanelTitle>
// //         </DetailPanelHeader>
// //         <DetailPanelContent className="px-6 py-6">
// //             <div className="grid grid-cols-12 gap-6">
// //                 <TextField
// //                     id="input-first-name"
// //                     placeholder="Enter first name"
// //                     className="col-span-4"
// //                     required
// //                     label="First name"
// //                     field={store.firstName}
// //                 />
// //                 <TextField
// //                     id="input-last-name"
// //                     placeholder="Enter last name"
// //                     className="col-span-4"
// //                     label="Last name"
// //                     field={store.lastName}
// //                 />
// //                 <TextField
// //                     id="input-username"
// //                     placeholder="Enter username"
// //                     className="col-span-4"
// //                     required
// //                     label="Username"
// //                     field={store.username}
// //                 />
// //                 <SelectField
// //                     id="input-gender"
// //                     label="Gender"
// //                     required
// //                     className="col-span-4"
// //                     field={store.gender}
// //                     placeholder="Select gender"
// //                     options={Gender.values}
// //                     valueGetter={(v: Gender | null) => v?.value || ""}
// //                     valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
// //                     optionValueGetter={(g: Gender) => g.value}
// //                     optionLabelGetter={(g: Gender) => g.label}
// //                     clearable={true}
// //                 />
// //                 <TextField
// //                     placeholder="Enter email address"
// //                     className="col-span-4"
// //                     required={true}
// //                     label="Email"
// //                     field={store.email}
// //                     type="email"
// //                 />
// //                 <TextField
// //                     placeholder="Enter mobile number"
// //                     className="col-span-4"
// //                     required={true}
// //                     label="Mobile"
// //                     field={store.phone}
// //                     type="tel"
// //                 />
// //                 <Observer>
// //                     {() => (
// //                         <SelectField
// //                             label="Role"
// //                             required
// //                             className="col-span-4"
// //                             field={store.role}
// //                             placeholder="Select role"
// //                             options={store.roles}
// //                             valueGetter={(r: RoleLookupItem | null) => r?.id ?? ""}
// //                             valueSetter={(value: number) => {
// //                                 const role = store.roles.find(r => r.id === Number(value));
// //                                 return role || null;
// //                             }}
// //                             optionValueGetter={(r: RoleLookupItem) => r.id}
// //                             optionLabelGetter={(r: RoleLookupItem) => r.name}
// //                             clearable={true}
// //                         />
// //                     )}
// //                 </Observer>
// //                 {!store.isEdit && (
// //                     <TextField
// //                         placeholder="Create password"
// //                         className="col-span-4"
// //                         required={true}
// //                         label="Password"
// //                         field={store.password}
// //                         type="password"
// //                     />
// //                 )}
// //             </div>
// //         </DetailPanelContent>
// //     </DetailPanelCard>);
// // }

// // function ProfessionalInformationView() {
// //     const store = useUpsertUserStore();
// //     return (<Observer>
// //         {() => {
// //             if (!store.isDoctorRoleSelected) {
// //                 return null;
// //             }
// //             return (
// //                 <DetailPanelCard>
// //                     <DetailPanelHeader>
// //                         <DetailPanelTitle>Professional Information</DetailPanelTitle>
// //                     </DetailPanelHeader>
// //                     <DetailPanelContent className="px-6 py-6">
// //                         <div className="grid grid-cols-12 gap-6">
// //                             <TextField
// //                                 placeholder="Enter qualification"
// //                                 className="col-span-4"
// //                                 required={true}
// //                                 label="Qualification"
// //                                 field={store.qualification}
// //                             />
// //                             <TextField
// //                                 placeholder="Enter speciality"
// //                                 className="col-span-4"
// //                                 required={true}
// //                                 label="Speciality"
// //                                 field={store.speciality}
// //                             />
// //                             <TextField
// //                                 placeholder="Enter registration number"
// //                                 className="col-span-4"
// //                                 required={true}
// //                                 label="Registration Number"
// //                                 field={store.registrationNo}
// //                             />
// //                             <TextField
// //                                 placeholder="Select career start date"
// //                                 className="col-span-4"
// //                                 required={true}
// //                                 label="Career Start Date"
// //                                 field={store.careerStartDate}
// //                                 type="date"
// //                             />
// //                             <TextField
// //                                 placeholder="Experience"
// //                                 className="col-span-4"
// //                                 label="Experience"
// //                                 field={store.experience}
// //                                 disabled={true}
// //                             />
// //                         </div>
// //                     </DetailPanelContent>
// //                 </DetailPanelCard>
// //             );
// //         }}
// //     </Observer>);
// // }