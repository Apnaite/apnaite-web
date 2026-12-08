import { useState, type FormEvent } from "react";

import { Button, Checkbox, Field, NumberStepper } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Local demo for replying to functions and seeing the sample headcount update. */
export function SampleRsvpForm({
  functions,
}: {
  functions: readonly { name: string; count: number }[];
}) {
  const [attending, setAttending] = useState(() => functions.map((_, index) => index === 0));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<string>();

  const clearMessages = () => {
    setError(undefined);
    setResult(undefined);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(undefined);
    if (!attending.includes(true)) return setError("Select a function to send your sample RSVP.");
    const guests = adults + children;
    if (guests < 1) return setError("Add at least one adult or child.");
    setResult(
      functions
        .filter((_, index) => attending[index])
        .map((fn) => `${fn.name} count updated from ${fn.count} to ${fn.count + guests}.`)
        .join(" "),
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={clearMessages}
      className="flex flex-col gap-3 px-6 pt-3 pb-6"
    >
      <fieldset>
        <legend className="text-sm font-extrabold">Which functions will you attend?</legend>
        {functions.map((fn, index) => (
          <Checkbox
            key={fn.name}
            name={`function-${index}`}
            label={fn.name}
            checked={attending[index]}
            onChange={(event) => {
              const checked = event.currentTarget.checked;
              setAttending((current) => current.map((value, i) => (i === index ? checked : value)));
            }}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-extrabold">Guests in your family</legend>
        <span className="grid grid-cols-2 gap-3">
          <Field label="Adults">
            <NumberStepper
              name="adults"
              max={20}
              value={adults}
              onValueChange={(value) => {
                setAdults(value);
                clearMessages();
              }}
            />
          </Field>
          <Field label="Children">
            <NumberStepper
              name="children"
              max={20}
              value={children}
              onValueChange={(value) => {
                setChildren(value);
                clearMessages();
              }}
            />
          </Field>
        </span>
      </fieldset>

      {error ? (
        <p role="alert" className="rounded-md bg-danger-subtle p-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" variant="accent" shape="pill" className="self-start">
        Send sample RSVP
      </Button>

      <p
        aria-live="polite"
        className={cn("rounded-md bg-accent-subtle p-3 text-sm", !result && "hidden")}
      >
        {result}
      </p>
    </form>
  );
}
