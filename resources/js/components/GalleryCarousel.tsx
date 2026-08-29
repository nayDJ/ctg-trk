import { useCallback, useEffect, useState } from "react"
import Autoplay from "embla-carousel-autoplay"

import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"

interface GalleryItem {
  id: number
  caption: string | null
  image: string
  credit: string | null
}

interface GalleryCarouselProps {
  items: GalleryItem[]
  autoPlay?: boolean
  interval?: number
}

export function GalleryCarousel({
  items,
  autoPlay = true,
  interval = 5000,
}: GalleryCarouselProps) {
  const [mainApi, setMainApi] = useState<CarouselApi>()
  const [thumbApi, setThumbApi] = useState<CarouselApi>()
  const [selectedIndex, setSelectedIndex] = useState(0)

  const onThumbClick = useCallback(
    (index: number) => {
      if (!mainApi || !thumbApi) return
      mainApi.scrollTo(index)
    },
    [mainApi, thumbApi]
  )

  const onSelect = useCallback(() => {
    if (!mainApi || !thumbApi) return
    const index = mainApi.selectedScrollSnap()
    setSelectedIndex(index)
    thumbApi.scrollTo(index)
  }, [mainApi, thumbApi])

  useEffect(() => {
    if (!mainApi) return
    onSelect()
    mainApi.on("select", onSelect)
    mainApi.on("reInit", onSelect)
    return () => {
      mainApi.off("select", onSelect)
      mainApi.off("reInit", onSelect)
    }
  }, [mainApi, onSelect])

  if (items.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-xl p-12 text-center">
        <p className="text-muted-foreground">Belum ada foto.</p>
      </div>
    )
  }

  const currentItem = items[selectedIndex]

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Main carousel */}
      <Carousel
        setApi={setMainApi}
        className="w-full"
        plugins={
          autoPlay
            ? [
                Autoplay({
                  delay: interval,
                  stopOnInteraction: false,
                  stopOnMouseEnter: true,
                }),
              ]
            : []
        }
      >
        <CarouselContent>
          {items.map((item) => (
            <CarouselItem key={item.id}>
              <div className="relative aspect-video overflow-hidden rounded-xl">
                <img
                  src={`/storage/${item.image}`}
                  alt={item.caption || ""}
                  width={1000}
                  height={562}
                  className="h-full w-full object-cover"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                {/* Caption + Credit - bottom left */}
                {(item.caption || item.credit) && (
                  <div className="absolute bottom-0 left-0 p-4 text-white">
                    {item.caption && (
                      <p className="font-medium text-sm">{item.caption}</p>
                    )}
                    {item.credit && (
                      <p className="text-xs text-white/70">{item.credit}</p>
                    )}
                  </div>
                )}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Thumbnail carousel */}
      {items.length > 1 && (
        <Carousel
          setApi={setThumbApi}
          opts={{
            containScroll: "keepSnaps",
            dragFree: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 flex-row">
            {items.map((item, index) => (
              <CarouselItem
                key={item.id}
                className="basis-1/5 cursor-pointer pl-2 sm:basis-1/6"
                onClick={() => onThumbClick(index)}
              >
                <div
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-lg border-2 transition-all",
                    index === selectedIndex
                      ? "border-primary opacity-100"
                      : "border-transparent opacity-40 hover:opacity-70"
                  )}
                >
                  <img
                    src={`/storage/${item.image}`}
                    alt={item.caption || ""}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}
    </div>
  )
}
