// resources/js/Pages/Village/Activities/Show.jsx
import React from "react";
import { Head, Link } from "@inertiajs/react";
import { motion, useScroll, useTransform } from "framer-motion";
import MainLayout from "@/Layouts/MainLayout";
import MediaBackground from "@/Components/MediaBackground";
import { ActivityCard } from "@/Components/Cards/Index";

const ActivityShow = ({ village, activity, relatedActivities = [] }) => {
    const { scrollY } = useScroll();
    const heroY = useTransform(scrollY, [0, 800], [0, -200]);
    const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);

    const isLearn = activity.type === "learn";
    const typeIcon = isLearn ? "🎓" : "🥾";
    const typeLabel = isLearn ? "LEARN" : "DO";

    const highlights = Array.isArray(activity.highlights)
        ? activity.highlights
        : [];
    const whatToBring = Array.isArray(activity.what_to_bring)
        ? activity.what_to_bring
        : [];

    const infoItems = [
        activity.duration && { icon: "⏱️", label: "Durasi", value: activity.duration },
        activity.best_time && {
            icon: "🕒",
            label: "Waktu Terbaik",
            value: activity.best_time,
        },
    ].filter(Boolean);

    return (
        <MainLayout title={activity.name} description={activity.short_description}>
            <Head title={`${activity.name} - ${village.name}`} />

            <MediaBackground
                context="activities"
                village={village}
                enableControls={true}
                blur={true}
                audioOnly={true}
                disableAudio={true}
                controlsId="activity-media-controls"
                fallbackVideo="/video/videobackground.mp4"
                fallbackAudio="/audio/sasakbacksong.mp3"
            />

            {/* Activity Image Background Overlay */}
            <div
                className="fixed inset-0 bg-cover bg-center z-0"
                style={{
                    backgroundImage: activity.image_url
                        ? `url(${activity.image_url})`
                        : "none",
                }}
            >
                <div className="absolute inset-0 bg-black/50" />
            </div>

            {/* Hero Section */}
            <motion.section
                className="relative min-h-screen flex items-center justify-center"
                style={{ y: heroY, opacity: heroOpacity }}
            >
                <div className="relative z-10 text-center max-w-5xl mx-auto px-6 py-20">
                    <motion.nav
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
                            <Link
                                href="/activities"
                                className="hover:text-white transition-colors"
                            >
                                Aktivitas
                            </Link>
                            <span>/</span>
                            <span className="text-white">{activity.name}</span>
                        </div>
                    </motion.nav>

                    <motion.h1
                        className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-green-200 to-blue-200 bg-clip-text text-transparent"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.5 }}
                    >
                        {activity.name}
                    </motion.h1>

                    <motion.div
                        className="flex flex-wrap items-center justify-center gap-4 mb-8"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.7 }}
                    >
                        <span
                            className={`px-6 py-3 rounded-full text-white font-semibold text-lg bg-gradient-to-r ${
                                isLearn
                                    ? "from-indigo-500 to-purple-600"
                                    : "from-teal-500 to-cyan-600"
                            }`}
                        >
                            {typeIcon} {typeLabel}
                        </span>
                        {activity.category && (
                            <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white">
                                {activity.category.name}
                            </span>
                        )}
                        <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white">
                            📍 {village.name}
                        </span>
                    </motion.div>

                    {activity.short_description && (
                        <motion.p
                            className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-12"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.9 }}
                        >
                            {activity.short_description}
                        </motion.p>
                    )}

                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 1.2 }}
                        onClick={() => {
                            document
                                .getElementById("details")
                                ?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="group inline-flex items-center px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-full hover:bg-white/20 transition-all duration-300 border border-white/30"
                    >
                        Selengkapnya
                        <svg
                            className="w-5 h-5 ml-2 group-hover:translate-y-1 transition-transform duration-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 14l-7 7m0 0l-7-7m7 7V3"
                            />
                        </svg>
                    </motion.button>
                </div>
            </motion.section>

            {/* Main Content (light panel) */}
            <div className="relative bg-white">
                <section id="details" className="py-20">
                    <div className="container mx-auto px-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                            {/* Left: description + highlights */}
                            <div className="lg:col-span-2">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <h2 className="text-3xl font-bold text-gray-900 mb-6">
                                        Tentang Aktivitas Ini
                                    </h2>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                                        {activity.description}
                                    </p>
                                </motion.div>

                                {highlights.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.6, delay: 0.1 }}
                                        className="mt-10"
                                    >
                                        <h3 className="text-2xl font-bold text-gray-900 mb-4">
                                            ✨ Highlights
                                        </h3>
                                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {highlights.map((item, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2 bg-gray-50 rounded-lg p-3 text-gray-700"
                                                >
                                                    <span className="text-green-500 mt-0.5">
                                                        ✓
                                                    </span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </motion.div>
                                )}

                                {whatToBring.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.6, delay: 0.2 }}
                                        className="mt-10"
                                    >
                                        <h3 className="text-2xl font-bold text-gray-900 mb-4">
                                            🎒 Yang Perlu Dibawa
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {whatToBring.map((item, i) => (
                                                <span
                                                    key={i}
                                                    className="px-3 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded-full text-sm"
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            {/* Right: info + actions */}
                            <div className="lg:col-span-1">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.1 }}
                                    className="bg-gray-50 rounded-2xl p-6 border border-gray-200 sticky top-24"
                                >
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                                        Informasi
                                    </h3>

                                    <dl className="space-y-4">
                                        {infoItems.map((info, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <span className="text-xl">
                                                    {info.icon}
                                                </span>
                                                <div>
                                                    <dt className="text-sm text-gray-500">
                                                        {info.label}
                                                    </dt>
                                                    <dd className="text-gray-900 font-medium">
                                                        {info.value}
                                                    </dd>
                                                </div>
                                            </div>
                                        ))}
                                        {infoItems.length === 0 && (
                                            <p className="text-sm text-gray-400">
                                                Detail tambahan belum tersedia.
                                            </p>
                                        )}
                                    </dl>

                                    {(activity.place || activity.sme) && (
                                        <div className="mt-6 space-y-3">
                                            {activity.place && (
                                                <Link
                                                    href={`/places/${activity.place.slug}`}
                                                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-full font-medium hover:opacity-90 transition-opacity"
                                                >
                                                    📍 Lihat Lokasi
                                                </Link>
                                            )}
                                            {activity.sme && (
                                                <Link
                                                    href={`/smes/${activity.sme.slug}`}
                                                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-white border border-gray-300 text-gray-800 rounded-full font-medium hover:bg-gray-100 transition-colors"
                                                >
                                                    🧑‍🌾 Hubungi Penyelenggara
                                                </Link>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Related activities (dark band so the glass cards stay legible) */}
                {relatedActivities.length > 0 && (
                    <section className="py-20 bg-gray-900">
                        <div className="container mx-auto px-6">
                            <h2 className="text-3xl font-bold text-white mb-10 text-center">
                                Aktivitas {typeLabel} Lainnya
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {relatedActivities.map((related, index) => (
                                    <ActivityCard
                                        key={related.id}
                                        activity={related}
                                        index={index}
                                        village={village}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </MainLayout>
    );
};

export default ActivityShow;
