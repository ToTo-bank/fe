import { useQuery } from '@tanstack/react-query'
import { travelApi } from '../api/travelsApi'

export const useCountriesQuery = () => {
  return useQuery({
    queryKey: ['travels', 'countries'],
    queryFn: () => travelApi.getCountries(),
    staleTime: 1000 * 60 * 60, // 1 hour, since country list won't change often
  })
}
