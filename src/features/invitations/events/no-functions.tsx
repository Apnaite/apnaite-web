import { Heading, Text } from "@/components/ui";

/** For a link that, right now, may see none of the functions (the host hasn't chosen yet). */
export function NoFunctionsYet({ title, greeting }: { title: string; greeting?: string }) {
  return (
    <main
      id="main"
      className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-6 py-16 text-center"
    >
      <Text className="text-muted-foreground">
        {greeting ? `${greeting}, you’re invited to` : "You’re invited to"}
      </Text>
      <Heading as="h1" size="lg" className="text-primary">
        {title}
      </Heading>
      <Text className="text-muted-foreground">
        The hosts will share the details of your celebrations here soon. Keep this link to see them.
      </Text>
    </main>
  );
}
