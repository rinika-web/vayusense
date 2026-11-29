"use client";
import LocationSearch from "@/components/location/LocationSearch";

type Location = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  state: string;
  timezone: string;
};

type HeaderProps = {
  selectedLocation: Location | null;
  onLocationSelect: (location: Location) => void;
};

export default function Header({
  selectedLocation,
  onLocationSelect,
}: HeaderProps) {
  return (
    <header className="flex min-h-[76px] w-full items-center justify-between border-b border-border bg-white px-8 py-3">

      {/* Location selector */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-lg text-primary">
          ⌖
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-text-muted">
            YOUR LOCATION
          </p>

          <div className="mt-1">
            {selectedLocation ? (
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {selectedLocation.name}, {selectedLocation.country}
                </p>
                <p className="text-[10px] text-text-muted">
                  {selectedLocation.state}
                </p>
              </div>
            ) : (
              <p className="text-sm font-semibold text-foreground">
                Select your location
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-5">

        <div className="hidden md:block">
          <LocationSearch onSelect={onLocationSelect} />
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border text-lg text-text-secondary transition hover:bg-background"
        >
          ♧
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 border-l border-border pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-sm font-semibold text-primary">
            R
          </div>

          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-foreground">
              Guest User
            </p>
            <p className="text-[10px] text-text-muted">
              Family account
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}