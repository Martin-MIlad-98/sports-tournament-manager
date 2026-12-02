@results-validation @us-09
Feature: US-09 Validate match results
  As an organiser, I want invalid scores rejected
  so that wrong data never reaches the standings.

  Background:
    Given a result-entry tournament where "Alpha" plays "Bravo"

  Scenario Outline: Invalid scores are rejected with a clear message
    When the organiser saves the score "<home>" - "<away>" for the match
    Then the score is refused with the message "<message>"
    And the match is still "scheduled"

    Examples:
      | home | away | message                            |
      | -1   | 0    | Home goals cannot be negative.     |
      | 2    | -3   | Away goals cannot be negative.     |
      | abc  | 1    | Home goals must be a number.       |
      | 1.5  | 0    | Home goals must be a whole number. |
      |      | 2    | Home goals are required.           |

  Scenario: Only a match that exists and is not yet played can receive a first result
    Given the match already has the result 2 - 1
    When the organiser saves the score "3" - "3" for the match
    Then the score is refused with the message "This match already has a result."
    And the standings still show "Alpha" with 3 points
