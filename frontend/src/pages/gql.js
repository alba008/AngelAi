// src/pages/gql.js
import { gql } from "@apollo/client";

/** List messages (your actual fields) */
export const QUERY_MESSAGES = gql`
  query Messages($limit: Int) {
    messages(limit: $limit) {
      id
      number
      mood
      content
      createdAt
    }
  }
`;

/** Optional: fetch a single message by id (if your API supports it) */
export const QUERY_MESSAGE_BY_ID = gql`
  query Message($id: ID!) {
    message(id: $id) {
      id
      number
      mood
      content
      createdAt
    }
  }
`;

/** Your existing mutation */
export const MUTATE_INTERPRET = gql`
  mutation Interpret($number: String, $mirrorHour: String, $mood: String) {
    interpretNumberOrMirror(number: $number, mirrorHour: $mirrorHour, mood: $mood) {
      id
      number
      mood
      content
      createdAt
    }
  }
`;
