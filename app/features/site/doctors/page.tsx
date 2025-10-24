import { useEffect, useState } from "react";

type Doctor = {
    id: number;
    name: string;
}

async function queryDoctors(): Promise<Doctor[]> {
    await new Promise((resolve) => setTimeout(resolve, 1000));


    return [
        { id: 1, name: "Dr. Smith" },
        { id: 2, name: "Dr. Johnson" },
    ];
}


export default function DoctorsListPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [doctors, setDoctors] = useState<Doctor[]>([]);

    useEffect(() => {
        async function fetchDoctors() {
            const data = await queryDoctors();
            setDoctors(data);
        }
        fetchDoctors().then(() => setIsLoading(false)).catch((error) => {
            setIsLoading(false);
            setErrorMessage(error.message);
        });
    }, []);

    return (
        <div>
            <AppBar title="List of all doctors" doctors={doctors} numberOfTabs={3}  nameOfLoggedInUser="Alice" />
            {isLoading ? <div>Loading...</div> : null}
            {errorMessage ? <DoctorsListError message={errorMessage} /> : null}
            {!isLoading && !errorMessage ? <DoctorsList doctors={doctors} /> : null}
        </div>
    );
}



function AppBar({ title, doctors, numberOfTabs, nameOfLoggedInUser}: { title: string; doctors: Doctor[]; numberOfTabs: number, nameOfLoggedInUser?: string }) {
    return (
        <header>
            <div>Number of Tabs: {numberOfTabs}</div>
            <DoctorsHeader doctors={doctors} title={title} />
        </header>
    );
}


function DoctorsHeader({ doctors, title, nameOfLoggedInUser }: { doctors: Doctor[], title?: string , nameOfLoggedInUser?: string}) {
    return (<header>
        <h1>{title || "Doctors"}</h1>
        <h2>Total Doctors: {doctors.length}</h2>
        <div>Logged In User is: {nameOfLoggedInUser || "Guest"}</div>
    </header>
    );
}


function DoctorsList({ doctors }: { doctors: Doctor[] }) {
    return (
        <ul>
            {doctors.map((doctor) => (
                <DoctorItem key={doctor.id} doctor={doctor} />
            ))}
        </ul>
    );
}




function DoctorItem({ doctor }: { doctor: Doctor }) {
    return <li>{doctor.name}</li>;
}




function DoctorsListError({ message }: { message: string }) {
    return (<div>
        Error Message is: {message}
    </div>);
}