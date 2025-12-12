// src/pages/ApolloProbe.tsx
import { gql, useQuery } from "@apollo/client";

const PING = gql`
  query Probe($limit: Int) {
    messages(limit: $limit) { id mood content createdAt }
    me { id username email displayName }
  }
`;

export default function ApolloProbe() {
  const { data, loading, error } = useQuery(PING, { variables: { limit: 3 } });

  if (loading) return <pre>Loading…</pre>;
  if (error)   return <pre style={{color:'red'}}>Error: {error.message}</pre>;

  return (
    <div style={{padding: 16}}>
      <h2>Apollo Probe</h2>
      <h3>me</h3>
      <pre>{JSON.stringify(data?.me, null, 2)}</pre>
      <h3>messages (3)</h3>
      <pre>{JSON.stringify(data?.messages, null, 2)}</pre>
    </div>
  );
}
