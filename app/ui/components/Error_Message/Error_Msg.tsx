import React from "react";

interface ErrorMsgProps {
    children: React.ReactNode;
}

const Error_Msg: React.FC<ErrorMsgProps> = ({ children }) => {
    return (
        <div className="text-red-500 text-sm">
            {children}
        </div>
    );
};

export default Error_Msg;