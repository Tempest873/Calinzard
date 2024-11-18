"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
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
				<Card>
					<CardHeader className="space-y-1">
						<CardTitle className="text-2xl text-center">Welcome back</CardTitle>
						<CardDescription className="text-center">
							Sign in to your account to continue
						</CardDescription>
					</CardHeader>
					<CardContent className="grid gap-4">
						<UserAuthForm />
					</CardContent>
					<CardFooter className="flex flex-col gap-4 text-sm text-muted-foreground">
						<div className="text-center text-sm">
							By continuing, you agree to our{" "}
							<a
								href="/terms"
								className="underline underline-offset-4 hover:text-primary"
							>
								Terms of Service
							</a>{" "}
							and{" "}
							<a
								href="/privacy"
								className="underline underline-offset-4 hover:text-primary"
							>
								Privacy Policy
							</a>
							.
						</div>
					</CardFooter>
				</Card>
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
		<div className="grid gap-2">
			<Button
				variant="outline"
				className="w-full"
				onClick={(e) => {
					e.preventDefault();
					setIsPending(true);
					router.push("/login/google");
				}}
				disabled={isPending}
			>
				{isPending ? (
					<Loader2 className="mr-2 h-4 w-4 animate-spin" />
				) : (
					<Google className="mr-2 h-4 w-4" />
				)}
				Continue with Google
			</Button>
		</div>
	);
}
