// BackEnd/repositories/simulationRepository.js

export async function createSimulation(supabase, simulationData) {
  const { data, error } = await supabase
    .from("simulations")
    .insert(simulationData)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getSimulationsByReality(supabase, realityId) {
  const { data, error } = await supabase
    .from("simulations")
    .select("*")
    .eq("reality_id", realityId)
    .order("generated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function getSimulationById(supabase, simulationId) {
  const { data, error } = await supabase
    .from("simulations")
    .select("*")
    .eq("id", simulationId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteSimulation(supabase, simulationId) {
  const { error } = await supabase
    .from("simulations")
    .delete()
    .eq("id", simulationId);

  if (error) {
    throw error;
  }
}
