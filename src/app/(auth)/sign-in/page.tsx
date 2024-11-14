"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Google from "~icons/logos/google-icon";

export default function SignInPage() {
	return (
		<div className="container relative h-full flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
			<div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
				<div className="absolute inset-0 bg-black">
					<Image
						src="/logo.png"
						alt="EventFlow illustration"
						width={700} // Adjust as needed
						height={500} // Adjust as needed
						className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
					/>
				</div>
			</div>
			<div className="lg:p-8">
				<div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
					<div className="flex flex-col space-y-2 text-center">
						<h1 className="font-semibold text-2xl tracking-tight">
							Login with Google
						</h1>
					</div>
					<UserAuthForm />
				</div>
			</div>
		</div>
	);
}

function UserAuthForm() {
	const [isPending, setIsPending] = useState(false);
	const router = useRouter();

	useEffect(() => {
		return () => setIsPending(false);
	}, []);

	return (
		<main className="grid gap-6">
			<Button
				variant="outline"
				onClick={(e) => {
					e.preventDefault();
					setIsPending(true);
					router.push("/login/google");
				}}
			>
				{isPending ? (
					<Loader2 className="mr-2 h-4 w-4 animate-spin" />
				) : (
					<Google className="mr-2 h-4 w-4" />
				)}{" "}
				Google
			</Button>
		</main>
	);
}
