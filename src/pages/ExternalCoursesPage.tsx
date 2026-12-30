import React, { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import { CourseLessonView } from "../components/CourseLessonView";
import {
    getExternalCourseLogo,
    getExternalLessonPlan,
    getExternalCourseDescription,
} from "../data/externalCourseContent";
import type { ExternalCourse } from "../types/codeverse";

export const ExternalCoursesPage: React.FC = () => {
    const { externalCourses, advanceExternalCourseLesson } = useCodeVerse();
    const [query, setQuery] = useState("");
    const [activeId, setActiveId] = useState<string | null>(null);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return externalCourses.filter((c) => {
            if (!q) return true;
            return [c.title, c.provider, c.notes, ...(c.topics || [])].join(" ").toLowerCase().includes(q);
        });
    }, [externalCourses, query]);

    const activeCourse = externalCourses.find((c) => c.id === activeId) ?? null;

    const toCatalog = (course: ExternalCourse): any => {
        const plan = getExternalLessonPlan(course);
        return {
            id: course.id,
            title: course.title,
            description: getExternalCourseDescription(course),
            language: "JavaScript",
            level: "Intermediate",
            lessonsTotal: plan.length,
            lessonsCompleted: course.lessonsCompleted || 0,
            enrolled: true,
            durationHours: plan.length,
            topics: plan,
            logo: getExternalCourseLogo(course),
        };
    };

    const externalCard = (course: ExternalCourse) => (
        <button
            key={course.id}
            type="button"
            onClick={() => setActiveId(course.id)}
            aria-label={`Open ${course.title} course`}
            className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col items-center justify-center gap-4 text-center cursor-pointer min-h-[180px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
            <div className="w-16 h-16 rounded-2xl border hud-border bg-ss-dark-roast/60 flex items-center justify-center text-primary">
                <Icon name={getExternalCourseLogo(course)} className="w-9 h-9" />
            </div>
            <h2 className="font-headline text-lg font-semibold text-text-primary">{course.title}</h2>
        </button>
    );

    if (activeCourse) {
        const catalog = toCatalog(activeCourse);
        return (
            <CourseLessonView
                course={catalog}
                onClose={() => setActiveId(null)}
                onEnroll={() => advanceExternalCourseLesson(activeCourse.id)}
                onAdvance={() => advanceExternalCourseLesson(activeCourse.id)}
            />
        );
    }

    return (
        <div className="flex flex-col gap-7">
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">External </span>
                        {""}Courses
                    </h1>

                    <p className="font-body text-sm text-text-secondary mt-1">
                        Track outside study alongside CodeVerse.
                    </p>
                </div>
            </section>

            <section className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-sm text-text-secondary">Browse external courses or search by title.</p>
                <div className="relative w-full md:w-80 shrink-0">
                    <label htmlFor="ext-search" className="sr-only">
                        Search external courses
                    </label>
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
                        <Icon name="search" className="w-4 h-4" />
                    </span>
                    <input
                        id="ext-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search external courses..."
                        className="w-full rounded-lg bg-ss-dark-roast/90 border hud-border pl-9 pr-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/50"
                        maxLength={100}
                    />
                </div>
            </section>

            {filtered.length === 0 ? (
                <div className="hud-card rounded-2xl border p-12 text-center">
                    <p className="font-headline text-base font-semibold text-text-primary">No external courses match</p>
                    <p className="font-body text-sm text-text-secondary mt-1">Try a different search.</p>
                </div>
            ) : (
                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                    {filtered.map(externalCard)}
                </section>
            )}
        </div>
    );
};
