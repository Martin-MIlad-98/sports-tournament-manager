@points @us-12
Feature: US-12 Calculate points correctly
  As a spectator, I want points calculated by the official rule
  so that the table is trustworthy.

  Background:
    Given a points tournament with the teams "Alpha, Bravo, Charlie"

  Scenario Outline: A win gives 3 points, a draw 1 point and a loss 0 points
    When the points match "Alpha" v "Bravo" ends <home> - <away>
    Then the points table shows "Alpha" with <alpha> points and "Bravo" with <bravo> points

    Examples:
      | home | away | alpha | bravo |
      | 2    | 0    | 3     | 0     |
      | 1    | 4    | 0     | 3     |
      | 2    | 2    | 1     | 1     |

  Scenario: A team that has not played shows 0 in every column
    When the points match "Alpha" v "Bravo" ends 1 - 0
    Then "Charlie" shows 0 in every column of the points table

  Scenario: The full table uses points, goal difference, goals scored and head-to-head
    Given the points match "Alpha" v "Bravo" ends 1 - 2
    And the points match "Alpha" v "Charlie" ends 1 - 0
    And the points match "Bravo" v "Charlie" ends 0 - 1
    Then the points table order is "1 Alpha, 2 Bravo, 3 Charlie"
