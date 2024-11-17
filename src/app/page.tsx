import { getCurrentSession } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function LandingPage() {
	const { session } = await getCurrentSession();
	if (session) {
		redirect("/dashboard");
	}
	return (
		<div className="flex min-h-screen flex-col">
			<header className="flex h-14 items-center px-4 lg:px-6">
				<Link className="flex items-center justify-center" href="#">
					<Image
						src="/logo.png"
						alt="EventFlow illustration"
						width={40} // Adjust as needed
						height={40} // Adjust as needed
						className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
					/>
				</Link>
				<nav className="ml-auto flex gap-4 sm:gap-6">
					<Link
						className="font-medium text-sm underline-offset-4 hover:underline"
						href="/sign-in"
					>
						Sign In
					</Link>
				</nav>
			</header>
			<main className="flex-1">
				<section className="w-full py-6 sm:py-12 md:py-24 lg:py-32 xl:py-48">
					<div className="container px-4 md:px-6">
						<div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_500px]">
							<Image
								src="/logo.png"
								alt="EventFlow illustration"
								width={700} // Adjust as needed
								height={500} // Adjust as needed
								className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
							/>
							<div className="flex flex-col justify-center space-y-4">
								<div className="space-y-2">
									<h1 className="font-bold text-3xl tracking-tighter sm:text-5xl xl:text-6xl/none">
										Automate Your Event Extraction from Emails
									</h1>
									<p className="max-w-[600px] text-neutral-500 md:text-xl dark:text-neutral-400">
										Select a date and let our AI parse your emails to extract
										events automatically. Save time and never miss an important
										appointment again.
									</p>
								</div>
								<div className="flex flex-col gap-2 min-[400px]:flex-row">
									<Link
										className="inline-flex h-10 items-center justify-center rounded-md bg-neutral-900 px-8 font-medium text-neutral-50 text-sm shadow transition-colors hover:bg-neutral-900/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-950 disabled:pointer-events-none disabled:opacity-50 dark:bg-neutral-50 dark:text-neutral-900 dark:focus-visible:ring-neutral-300 dark:hover:bg-neutral-50/90"
										href="/launch"
									>
										Get Started
									</Link>
								</div>
							</div>
						</div>
					</div>
				</section>
			</main>
			<footer className="flex w-full shrink-0 flex-col items-center gap-2 border-t px-4 py-6 sm:flex-row md:px-6">
				<p>© 2024 Calinzard. All rights reserved.</p>
			</footer>
		</div>
	);
}
