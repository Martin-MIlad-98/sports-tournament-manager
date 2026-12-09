@correction @us-19
Feature: US-19 Make correcting a result easy to find
  As an organiser, I want the correction of a result to be easy to find and clearly confirmed
  so that I know the standings are right.
  (From user feedback: users 1 and 3 could not find the Edit option and missed the confirmation.)

  Background:
    Given a correction tournament where "Alpha" beat "Bravo" 2 - 1 in round 1

  Scenario: A played match that was never corrected has no "Corrected" label
    Then the fixture list does not mark the match as corrected

  Scenario: A corrected match shows a "Corrected" label
    When the organiser corrects the result to 1 - 1
    Then the fixture list marks the match as corrected
    And the fixture list shows the score 1 - 1

  Scenario: A refused correction does not add the label
    When the organiser corrects the result to "2" - "1"
    Then the correction is refused with the message "The new score is the same as the saved score."
    And the fixture list does not mark the match as corrected
