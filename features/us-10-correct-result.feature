@correction @us-10
Feature: US-10 Correct a wrong result
  As an organiser, I want to correct a result I entered by mistake
  so that the standings stay accurate.

  Background:
    Given a correction tournament where "Alpha" beat "Bravo" 2 - 1 in round 1

  Scenario: The organiser corrects a played match and the standings are recalculated
    When the organiser corrects the result to 1 - 3
    Then the correction is saved as 1 - 3
    And the correction standings show "Bravo" with 3 points and "Alpha" with 0 points

  Scenario: The corrected match keeps its place in the fixture list
    When the organiser corrects the result to 0 - 0
    Then the corrected match is still the first match of round 1

  Scenario Outline: A wrong correction is refused with a clear message
    When the organiser corrects the result to "<home>" - "<away>"
    Then the correction is refused with the message "<message>"
    And the correction standings still show "Alpha" with 3 points

    Examples:
      | home | away | message                                       |
      | -1   | 0    | Home goals cannot be negative.                |
      | 1    | abc  | Away goals must be a number.                  |
      | 2    | 1    | The new score is the same as the saved score. |
