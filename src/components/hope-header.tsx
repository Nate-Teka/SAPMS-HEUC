import { GalleryVerticalEnd } from "lucide-react"

export function HopeHeader() {
  return (
    <div className="flex justify-center mb-8">
      <a href="#" className="flex items-center gap-2 font-medium">
        <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
          <GalleryVerticalEnd className="size-4" />
        </div>
        Hope SAPMS
      </a>
    </div>
  )
}
