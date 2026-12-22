// BackEnd/repositories/universeRepository.js

export async function createUniverse(supabase, universeData) {
  const { data, error } = await supabase
    .from("universes")
    .insert(universeData)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getUniverses(supabase) {
  const { data, error } = await supabase
    .from("universes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function getUniverseById(supabase, universeId) {
  const { data, error } = await supabase
    .from("universes")
    .select("*")
    .eq("id", universeId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateUniverse(supabase, universeId, patch) {
  const { data, error } = await supabase
    .from("universes")
    .update(patch)
    .eq("id", universeId)
    .select()
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteUniverse(supabase, universeId) {
  const { error } = await supabase
    .from("universes")
    .delete()
    .eq("id", universeId);

  if (error) {
    throw error;
  }
}
