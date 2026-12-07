@tie-break @us-13
Feature: US-13 Break ties by goal difference and goals scored
  As a spectator, I want teams with equal points ranked fairly
  so that the order is not disputed.

  Scenario Outline: Teams with equal points are separated by goal difference, then goals scored
    Given the tie-break rows
      | team | points | goal difference | goals scored |
      | A    | <ptsA> | <gdA>           | <gfA>        |
      | B    | <ptsB> | <gdB>           | <gfB>        |
    When the tie-break rules order the teams
    Then the tie-break order is "<order>"

    Examples:
      | ptsA | gdA | gfA | ptsB | gdB | gfB | order |
      | 6    | 1   | 4   | 3    | 5   | 9   | A, B  |
      | 4    | 1   | 8   | 4    | 3   | 5   | B, A  |
      | 4    | 2   | 6   | 4    | 2   | 7   | B, A  |
      | 4    | -1  | 2   | 4    | 0   | 1   | B, A  |

  Scenario: Teams equal on all three rules are left for head-to-head
    Given the tie-break rows
      | team | points | goal difference | goals scored |
      | B    | 4      | 2               | 6            |
      | A    | 4      | 2               | 6            |
    When the tie-break rules order the teams
    Then the tie-break order is "A, B"
    And the tie-break rules say "A" and "B" are still level
