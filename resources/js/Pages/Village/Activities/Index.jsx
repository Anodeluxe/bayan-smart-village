// resources/js/Pages/Village/Activities/Index.jsx
import React, { useState, useEffect } from "react";
import { Link } from "@inertiajs/react";
import { motion, useScroll, useTransform } from "framer-motion";
import MainLayout from "@/Layouts/MainLayout";
import MediaBackground from "@/Components/MediaBackground";
import FilterControls from "@/Components/FilterControls";
import SectionHeader from "@/Components/SectionHeader";
import { ActivityCard } from "@/Components/Cards/Index";
import Pagination from "@/Components/Pagination";
import SlideshowBackground from "@/Components/SlideshowBackground";
import { useSlideshowData, slideshowConfigs } from "@/hooks/useSlideshowData";

const ActivitiesPage = ({
    village,
    activities,
    categories = [],
    filters = {},
    activityTypes = {},
}) => {
    const activityData = activities?.data || [];
    const filterData = filters || {};
    const categoryData = categories || [];

    const [filteredActivities, setFilteredActivities] = useState(activityData);
    const [searchTerm, setSearchTerm] = useState(filterData.search || "");
    const [selectedCategory, setSelectedCategory] = useState(
        filterData.category || ""
    );
    const [selectedType, setSelectedType] = useState(filterData.type || "");
    const { scrollY } = useScroll();

    // Slideshow background from activity images
    const slideshowImages = useSlideshowData(activityData, {
        limit: 5,
        mapper: (activity) => ({
            id: activity.id,
            image_url: activity.image_url,
            title: activity.name,
            subtitle:
                activity.short_description ||
                activity.category?.name ||
                (activity.type === "learn" ? "Workshop" : "Aktivitas"),
        }),
    });

    const colorOverlay = useTransform(
        scrollY,
        [0, 500, 900, 1300],
        [
            "linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.5))",
            "linear-gradient(to bottom, rgba(20,184,166,0.7), rgba(8,145,178,0.8))",
            "linear-gradient(to bottom, rgba(8,145,178,0.6), rgba(15,23,42,0.7))",
            "linear-gradient(to bottom, rgba(15,23,42,0.4), rgba(0,0,0,0.6))",
        ]
    );

    useEffect(() => {
        let filtered = activityData;

        if (searchTerm) {
            filtered = filtered.filter(
                (activity) =>
                    activity.name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    activity.short_description
                        ?.toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    activity.description
                        ?.toLowerCase()
                        .includes(searchTerm.toLowerCase())
            );
        }

        if (selectedCategory) {
            filtered = filtered.filter(
                (activity) => activity.category?.id === selectedCategory
            );
        }

        if (selectedType) {
            filtered = filtered.filter(
                (activity) => activity.type === selectedType
            );
        }

        setFilteredActivities(filtered);
    }, [searchTerm, selectedCategory, selectedType, activityData]);

    // Type filter (DO / LEARN)
    const typeFilterComponent = (
        <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-white/50"
        >
            <option value="" className="text-black">
                Semua Tipe
            </option>
            <option value="do" className="text-black">
                🥾 DO
            </option>
            <option value="learn" className="text-black">
                🎓 LEARN
            </option>
        </select>
    );

    return (
        <MainLayout title="Activities">
            <MediaBackground
                context="activities"
                village={village}
                enableControls={true}
                blur={true}
                audioOnly={true}
                controlsId="activities-media-controls"
                fallbackVideo="/video/videobackground.mp4"
                fallbackAudio="/audio/sasakbacksong.mp3"
            />

            <motion.div
                className="fixed inset-0 z-5 pointer-events-none"
                style={{ background: colorOverlay }}
            />

            <SlideshowBackground
                images={slideshowImages}
                interval={slideshowConfigs.places.interval}
                transitionDuration={slideshowConfigs.places.transitionDuration}
                placeholderConfig={{
                    gradient: "from-teal-600 to-cyan-700",
                    icon: "🥾",
                    text: "Belum ada aktivitas untuk ditampilkan",
                }}
            />

            {/* Hero Section */}
            <section className="relative h-screen overflow-hidden z-10">
                <div className="absolute inset-0 bg-black/40 z-5"></div>

                <div className="absolute inset-0 flex items-center justify-center text-center z-20 flex-col gap-4">
                    <div className="max-w-4xl px-6">
                        <motion.nav
                            aria-label="Breadcrumb"
                            className="mb-8"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <div className="flex items-center justify-center space-x-2 text-white/70">
                                <Link
                                    href="/"
                                    className="hover:text-white transition-colors"
                                >
                                    {village.name}
                                </Link>
                                <span>/</span>
                                <span aria-current="page" className="text-white">Aktivitas</span>
                            </div>
                        </motion.nav>

                        <motion.h1
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className="text-6xl md:text-8xl font-bold text-white mb-6"
                        >
                            Aktivitas
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 1 }}
                            className="text-xl md:text-2xl text-gray-300 mb-8"
                        >
                            Hal-hal yang bisa Anda lakukan & pelajari di{" "}
                            {village?.name}
                        </motion.p>

                        <FilterControls
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                            selectedCategory={selectedCategory}
                            setSelectedCategory={setSelectedCategory}
                            categories={categoryData}
                            additionalFilters={[
                                { component: typeFilterComponent },
                            ]}
                            searchPlaceholder="Cari aktivitas..."
                            className="max-w-4xl mx-auto relative z-25"
                        />

                        {/* Type quick stats */}
                        {(activityTypes?.do?.count > 0 ||
                            activityTypes?.learn?.count > 0) && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.4, duration: 0.8 }}
                                className="flex items-center justify-center gap-3 mt-6"
                            >
                                {activityTypes?.do?.count > 0 && (
                                    <span className="px-4 py-2 bg-teal-500/20 border border-teal-400/30 rounded-full text-teal-200 text-sm">
                                        🥾 {activityTypes.do.count} DO
                                    </span>
                                )}
                                {activityTypes?.learn?.count > 0 && (
                                    <span className="px-4 py-2 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-indigo-200 text-sm">
                                        🎓 {activityTypes.learn.count} LEARN
                                    </span>
                                )}
                            </motion.div>
                        )}
                    </div>
                </div>
            </section>

            {/* Activities Grid Section */}
            <section className="min-h-screen relative overflow-hidden py-20 z-10">
                <div className="container mx-auto px-6">
                    <SectionHeader
                        title="Activity"
                        count={filteredActivities.length}
                        gradientColor="from-teal-400 to-cyan-500"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredActivities.map((activity, index) => (
                            <ActivityCard
                                key={activity.id}
                                activity={activity}
                                index={index}
                                village={village}
                            />
                        ))}
                    </div>

                    {filteredActivities.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20"
                        >
                            <div className="text-6xl mb-4">🥾</div>
                            <h3 className="text-2xl font-semibold text-white mb-2">
                                Tidak Ada Aktivitas
                            </h3>
                            <p className="text-gray-400">
                                Coba ubah pencarian atau filter Anda
                            </p>
                        </motion.div>
                    )}

                    {activities?.last_page > 1 && (
                        <Pagination paginationData={activities} theme="places" />
                    )}
                </div>
            </section>
        </MainLayout>
    );
};

export default ActivitiesPage;
