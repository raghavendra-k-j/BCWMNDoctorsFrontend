import { NavLink } from "react-router";

export function Header() {
    return (
        <header className="bg-white shadow-sm border-b">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="text-xl font-bold text-gray-900">
                    Clinic Management
                </div>
                <nav className="space-x-6">
                    <NavLink to="/" className="text-gray-700 hover:text-gray-900">Home</NavLink>
                    <NavLink to="/services" className="text-gray-700 hover:text-gray-900">Services</NavLink>
                    <NavLink to="/about" className="text-gray-700 hover:text-gray-900">About</NavLink>
                    <NavLink to="/contact" className="text-gray-700 hover:text-gray-900">Contact</NavLink>
                </nav>
            </div>
        </header>
    );
}