// BackEnd/repositories/realityRepository.js

export async function createReality(supabase, realityData) {
  const { data, error } = await supabase
    .from("realities")
    .insert(realityData)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createRealities(supabase, realitiesData) {
  const { data, error } = await supabase
    .from("realities")
    .insert(realitiesData)
    .select();

  if (error) {
    throw error;
  }

  return data;
}

export async function getRealitiesByUniverse(supabase, universeId) {
  const { data, error } = await supabase
    .from("realities")
    .select("*")
    .eq("universe_id", universeId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function getRealityById(supabase, realityId) {
  const { data, error } = await supabase
    .from("realities")
    .select("*")
    .eq("id", realityId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getRealitiesByIdsInUniverse(supabase, universeId, realityIds) {
  const { data, error } = await supabase
    .from("realities")
    .select("*")
    .eq("universe_id", universeId)
    .in("id", realityIds);

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteReality(supabase, realityId) {
  const { error } = await supabase
    .from("realities")
    .delete()
    .eq("id", realityId);

  if (error) {
    throw error;
  }
}
