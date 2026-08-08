// resources/js/Components/Cards/ActivityCard.jsx

import BaseCard from "./BaseCard";
import ImageCard from "./ImageCard";

const ActivityCard = ({ activity, index, village }) => {
    const isLearn = activity.type === "learn";

    const typeGradient = isLearn
        ? "from-indigo-500 to-purple-600"
        : "from-teal-500 to-cyan-600";

    const typeIcon = isLearn ? "🎓" : "🥾";

    const typeLabel = isLearn ? "LEARN" : "DO";

    const badges = [
        {
            content: `${typeIcon} ${typeLabel}`,
            className: `px-3 py-1 rounded-full text-xs font-medium text-white ${
                isLearn ? "bg-indigo-500" : "bg-teal-500"
            }`,
            position: "top-4 left-4",
        },
    ];

    if (activity.duration) {
        badges.push({
            content: `⏱️ ${activity.duration}`,
            className:
                "bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs",
            position: "bottom-4 right-4",
        });
    }

    return (
        <BaseCard
            href={`/activities/${activity.slug}`}
            index={index}
            className="overflow-hidden"
        >
            <ImageCard
                imageUrl={activity.image_url}
                title={activity.name}
                badges={badges}
                placeholderIcon={typeIcon}
                placeholderGradient={typeGradient}
                aspectRatio="h-56"
            />

            <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                    {activity.category && (
                        <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                isLearn
                                    ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                                    : "bg-teal-500/20 text-teal-300 border-teal-500/30"
                            }`}
                        >
                            {activity.category.name}
                        </span>
                    )}
                    {activity.sme && (
                        <span className="text-xs text-gray-400 line-clamp-1">
                            🧑‍🌾 {activity.sme.name}
                        </span>
                    )}
                </div>

                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-green-300 transition-colors duration-300 line-clamp-1">
                    {activity.name}
                </h3>

                <p className="text-gray-300 mb-4 leading-relaxed text-sm line-clamp-3">
                    {activity.short_description || activity.description}
                </p>

                <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-400">
                        {activity.place ? (
                            <span className="flex items-center line-clamp-1">
                                📍 {activity.place.name}
                            </span>
                        ) : activity.best_time ? (
                            <span className="flex items-center line-clamp-1">
                                🕒 {activity.best_time}
                            </span>
                        ) : (
                            <span>{typeIcon} {typeLabel}</span>
                        )}
                    </div>
                    <span className="group-hover:text-green-300 transition-colors duration-300 text-sm text-white">
                        View Details →
                    </span>
                </div>
            </div>
        </BaseCard>
    );
};

export default ActivityCard;
