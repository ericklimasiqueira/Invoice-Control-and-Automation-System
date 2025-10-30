import React from 'react';

interface CardProps {
    icon: React.ReactNode;
    title: string;
    mainValue: string | number;
    subValue?: string;
    bgColor?: string;
}

const Card: React.FC<CardProps> = ({  icon, title, mainValue, subValue, bgColor  }) => {
    return (
        <div className='bg-white/5 p-5 rounded-xl shadow-md border border-white/6 flex items-center gap-4'>
            <div className={`p-3 rounded-lg ${bgColor || 'bg-gray-600/20'}`}>
                {icon}
            </div>
            <div>
                <div className="text-sm text-white/80">{title}</div>
                <div className="text-2xl font-semibold">{mainValue}</div>
                {subValue && <div className="text-xs text-white/70">{subValue}</div>}
            </div>
        </div>
    );
};


export default Card;