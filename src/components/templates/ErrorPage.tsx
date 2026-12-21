import { CircleAlert } from "lucide-react";
import { Card } from "@/components/ui/card";

function ErrorPage({
  error = "خطا در اتصال به سرور یا پایگاه داده",
}: {
  error: string;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md items-center gap-0 rounded-lg p-6 text-center sm:p-8">
        <div className="mb-5 flex size-14 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden="true" className="size-7" strokeWidth={1.8} />
        </div>

        <h1 className="mb-3 text-xl font-semibold text-foreground sm:text-2xl">
          خطایی رخ داده است
        </h1>

        <p role="alert" className="text-sm leading-7 text-muted-foreground">
          {error}
        </p>
      </Card>
    </div>
  );
}

export default ErrorPage;
