import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Plus, Sparkles, Printer, ShieldCheck, Palette, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {
    const { auth } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard - CV Builder Studio" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
                {/* Hero Welcome Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-card border border-primary/20 p-6 sm:p-8 shadow-xs">
                    <div className="relative z-10 max-w-2xl space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/15 text-primary">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI-Ready Professional Resume Suite
                        </div>
                        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                            Welcome back, {auth.user?.name || 'Professional'}!
                        </h1>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                            Build compelling, ATS-friendly resumes with live preview, custom color palettes, modern typography, and 1-click PDF printing.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Link href="/cv/create">
                                <Button className="gap-2 font-medium shadow-sm">
                                    <Plus className="w-4 h-4" />
                                    Build New Resume
                                </Button>
                            </Link>
                            <Link href="/cv">
                                <Button variant="outline" className="gap-2 font-medium">
                                    <FileText className="w-4 h-4" />
                                    View All Resumes
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Feature Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border border-border/80 hover:border-primary/40 transition-all shadow-xs bg-card">
                        <CardHeader className="pb-2">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-2">
                                <Palette className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-base font-semibold">Multiple Modern Templates</CardTitle>
                            <CardDescription className="text-xs">
                                Choose between Modern Split, Executive, Creative, and Minimal designs with tailored color palettes.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="border border-border/80 hover:border-primary/40 transition-all shadow-xs bg-card">
                        <CardHeader className="pb-2">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2">
                                <Printer className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-base font-semibold">Print & PDF Ready</CardTitle>
                            <CardDescription className="text-xs">
                                Seamless A4 print formatting ensuring pixel-perfect paper resumes or digital PDF downloads.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="border border-border/80 hover:border-primary/40 transition-all shadow-xs bg-card">
                        <CardHeader className="pb-2">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-2">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-base font-semibold">Live Real-Time Sync</CardTitle>
                            <CardDescription className="text-xs">
                                Preview your changes in real-time as you type your work experience, education, and skills.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
