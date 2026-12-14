import { Button, Heading, Text } from "@/components/ui";
import { routes } from "@/config/routes";

export default function InvitationNotFound() {
  return (
    <main
      id="main"
      className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-6 py-16 text-center"
    >
      <Heading as="h1" size="lg" className="text-primary">
        This invitation isn’t available
      </Heading>
      <Text className="text-muted-foreground">
        The link may be mistyped, or the host may have removed the invitation. Ask the host to send
        it again.
      </Text>
      <Button href={routes.home} variant="outline" className="justify-self-center">
        Go to Apnaite
      </Button>
    </main>
  );
}
