@head-to-head @us-14
Feature: US-14 Break ties by head-to-head
  As a spectator, I want a final head-to-head tie-breaker
  so that two teams equal on everything else are still ranked.

  Scenario Outline: Two teams equal on points, goal difference and goals scored
    Given "Alpha" and "Bravo" are level on points, goal difference and goals scored
    And their head-to-head match ended "<home>" <homeGoals> - <awayGoals> "<away>"
    When the head-to-head rule ranks the table
    Then "Alpha" is ranked <alpha> and "Bravo" is ranked <bravo>

    Examples:
      | home  | homeGoals | awayGoals | away  | alpha | bravo |
      | Alpha | 2         | 1         | Bravo | 1     | 2     |
      | Bravo | 0         | 3         | Alpha | 1     | 2     |
      | Alpha | 0         | 1         | Bravo | 2     | 1     |
      | Bravo | 2         | 2         | Alpha | 1     | 1     |

  Scenario: Three teams still level share the same rank
    Given "Alpha", "Bravo" and "Charlie" are level on points, goal difference and goals scored
    And their head-to-head match ended "Alpha" 3 - 0 "Bravo"
    When the head-to-head rule ranks the table
    Then "Alpha", "Bravo" and "Charlie" are all ranked 1
