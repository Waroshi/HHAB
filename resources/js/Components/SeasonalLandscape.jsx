import { useEffect, useState } from 'react';
import spring from '../../images/seasons/spring.webp';
import summer from '../../images/seasons/summer.webp';
import autumn from '../../images/seasons/autumn.webp';
import winter from '../../images/seasons/winter.webp';

const seasons = {
    spring: { name: '春', months: '3–5月', image: spring },
    summer: { name: '夏', months: '6–8月', image: summer },
    autumn: { name: '秋', months: '9–11月', image: autumn },
    winter: { name: '冬', months: '12–2月', image: winter },
};

function currentSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return seasons.spring;
    if (month >= 6 && month <= 8) return seasons.summer;
    if (month >= 9 && month <= 11) return seasons.autumn;
    return seasons.winter;
}

export default function SeasonalLandscape({ children, className = '' }) {
    const [season, setSeason] = useState(currentSeason);

    useEffect(() => {
        let timer;
        function refresh() {
            setSeason(currentSeason());
            const now = new Date();
            const midnight = new Date(now);
            midnight.setHours(24, 0, 0, 0);
            clearTimeout(timer);
            timer = setTimeout(refresh, midnight - now);
        }
        refresh();
        window.addEventListener('pageshow', refresh);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('pageshow', refresh);
        };
    }, []);

    return (
        <div className={`relative isolate flex flex-col justify-end overflow-hidden bg-brand-800 text-white ${className}`}>
            <img src={season.image} alt="" className="absolute inset-0 -z-20 size-full object-cover object-center" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#092e29] via-[#123c32]/30 to-transparent" />
            <div className="w-fit rounded-full bg-[#123c32] px-3 py-1 text-xs font-semibold tracking-wide text-white">
                {season.name} <span aria-hidden="true">·</span> {season.months}
            </div>
            {children}
        </div>
    );
}
