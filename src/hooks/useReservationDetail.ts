import { getReservation } from "@/app/[locale]/reservation/api/api"
import { useQuery } from "@tanstack/react-query"

export const useReservation = () =>{
    return useQuery({
        queryKey: ["reservation"],
        queryFn: () => getReservation(),
    })
}
