import { axiosInstance } from '@/app/backend.instance';
import {
  ActorFilterRequestDto,
  ActorResponseDto,
  ActorFilterResponseDto,
  CreateActorRequestDto,
  ActorCreateResponseDto,
  ActorListResponseDto,
  UpdateActorRequestDto,
  ActorTypesResponseDto,
} from '../api-types';
import { ActorTableFilter } from '../models/filterModel';

type ActorType = NonNullable<ActorResponseDto['type']>;

export const getActorTypes = async (): Promise<ActorType[] | null> => {
  try {
    const res = await axiosInstance.get<
      ActorTypesResponseDto
    >(`${process.env.NEXT_PUBLIC_API_URL}/actors/types`, {
      headers: { 'Content-Type': 'application/json' },
    });
    return res.data.types as ActorType[];
  } catch (error) {
    return null;
  }
};

export const getActors = async () => {
  try {
    const res = await axiosInstance.get<ActorListResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data.actors;
  } catch (error) {
    return null;
  }
};

export const filterActors = async (filter: ActorTableFilter) => {
  try {
    const trimmedSearch = filter.search?.trim();
    const requestFilter = {
      skip: filter.skip,
      take: filter.take,
      orderBy: filter.orderBy ?? {},
      general: {
        ...filter.general,
        search: trimmedSearch || undefined,
      },
    } as ActorFilterRequestDto;

    const res = await axiosInstance.post<ActorFilterResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors/filter`,
      requestFilter,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const getActor = async (id: string) => {
  try {
    const res = await axiosInstance.get<ActorResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createNewActor = async (values: CreateActorRequestDto) => {
  try {
    const res = await axiosInstance.post<ActorCreateResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors`,
      values,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const updateActor = async (
  actorId: string,
  values: UpdateActorRequestDto
) => {
  try {
    const res = await axiosInstance.patch<ActorResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors/${actorId}`,
      values,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const verifyActor = async (actorId: string) => {
  try {
    const res = await axiosInstance.patch<ActorResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors/${actorId}/verify`,
      undefined,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const deleteActor = async (actorId: string) => {
  try {
    const res = await axiosInstance.delete<ActorResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/actors/${actorId}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};
