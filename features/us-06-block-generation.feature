@fixture-rules @us-06
Feature: US-06 Block invalid fixture generation
  As an organiser, I want the system to stop me from generating fixtures in invalid situations
  so that I never get a broken schedule.

  Scenario: Generation is blocked with fewer than 2 teams
    Given the tournament has 1 registered team for scheduling
    When the organiser asks to generate the fixtures
    Then generation is refused with status 400 and the message "At least 2 teams are required to generate fixtures."

  Scenario Outline: Generating again depends on confirmation and on results
    Given the tournament has 4 registered teams for scheduling
    And the fixtures were generated once
    And <results> results have been entered before regenerating
    When the organiser asks to generate the fixtures <confirmation>
    Then the generation outcome is "<outcome>"

    Examples:
      | results | confirmation           | outcome                                                                          |
      | no      | without confirming     | Fixtures already exist. Confirm to replace them with a new schedule.             |
      | no      | and confirms           | replaced with 6 matches                                                          |
      | some    | and confirms           | Fixtures cannot be generated again because results have already been entered.   |
