import { Modal } from '@/components/ui/modal'

export default function ProjectModalLoading() {
    return (
        <Modal>
            <div className="p-6 md:p-10 font-mono text-black">
                <div className="mb-8 space-y-3">
                    <div className="h-4 w-28 bg-black/15" />
                    <div className="h-10 w-3/4 bg-black/10" />
                </div>
                <div className="w-full aspect-video border-4 border-black bg-brutal-bg mb-8" />
                <div className="flex flex-wrap gap-2 mb-8">
                    <div className="h-7 w-20 bg-neon/60 border-2 border-black" />
                    <div className="h-7 w-24 bg-neon/60 border-2 border-black" />
                    <div className="h-7 w-16 bg-neon/60 border-2 border-black" />
                </div>
                <div className="space-y-3">
                    <div className="h-4 w-full bg-black/10" />
                    <div className="h-4 w-5/6 bg-black/10" />
                </div>
            </div>
        </Modal>
    )
}
